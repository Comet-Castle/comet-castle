import "server-only";
import { site } from "@/lib/content";

/**
 * Mailgun client — server-only.
 *
 * Uses the Mailgun HTTP API directly via `fetch` (no SDK dependency). Secrets
 * come from env vars; this module must never be imported on the client.
 */

/** True when all required Mailgun env vars are present. */
export function isMailgunConfigured(): boolean {
  return Boolean(
    process.env.MAILGUN_API_KEY &&
    process.env.MAILGUN_DOMAIN &&
    process.env.CONTACT_TO_EMAIL &&
    process.env.CONTACT_FROM_EMAIL,
  );
}

export interface MailgunSendResult {
  ok: boolean;
  /** Provider message ids on success; a short reason on failure. */
  ids?: string[];
  message?: string;
}

export interface ContactEmailInput {
  name: string;
  email: string;
  company?: string;
  message: string;
}

interface MailMessage {
  to: string;
  replyTo?: string;
  subject: string;
  text: string;
  html: string;
}

/** Strip characters that could break email headers/body (newlines, tabs,
 *  angle brackets) and cap length. The HTTP API mostly negates header injection,
 *  but this is belt-and-suspenders for the subject line. */
function clean(s: string): string {
  return s
    .replace(/[\r\n\t<>]/g, " ")
    .trim()
    .slice(0, 200);
}

/** Escape user-provided text before putting it in branded HTML email. */
function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Preserve line breaks from textarea copy in HTML email bodies. */
function formatLines(s: string): string {
  return escapeHtml(s).replace(/\n/g, "<br />");
}

/** Shared branded HTML email shell. Uses table-light, inline CSS for clients. */
function emailShell(title: string, intro: string, body: string): string {
  const logoUrl = `${site.url}/brand/logo/comet-castle-full-colour-dark.svg`;
  return `<!doctype html>
<html lang="en">
  <body style="margin:0;background:#FCFBF7;color:#142A52;font-family:Arial,Helvetica,sans-serif;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${escapeHtml(intro)}</div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#FCFBF7;background-image:radial-gradient(circle at 8% 12%, rgba(14,127,212,.18) 0 5px, transparent 6px),radial-gradient(circle at 20% 34%, rgba(216,13,70,.13) 0 4px, transparent 5px),radial-gradient(circle at 14% 78%, rgba(253,185,19,.24) 0 7px, transparent 8px),radial-gradient(circle at 33% 88%, rgba(14,127,212,.12) 0 4px, transparent 5px),radial-gradient(circle at 46% 18%, rgba(253,185,19,.18) 0 5px, transparent 6px),radial-gradient(circle at 62% 84%, rgba(216,13,70,.12) 0 6px, transparent 7px),radial-gradient(circle at 78% 20%, rgba(20,42,82,.10) 0 5px, transparent 6px),radial-gradient(circle at 90% 42%, rgba(14,127,212,.14) 0 6px, transparent 7px),radial-gradient(circle at 86% 78%, rgba(253,185,19,.20) 0 5px, transparent 6px);padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;background:#ffffff;border-radius:26px;box-shadow:0 12px 0 #e6e1d6;overflow:hidden;">
            <tr>
              <td align="center" style="background:#ffffff;padding:30px 26px 12px;">
                <img src="${logoUrl}" width="281" height="102" alt="Comet Castle" style="display:block;width:220px;max-width:78%;height:auto;margin:0 auto;border:0;" />
              </td>
            </tr>
            <tr>
              <td style="padding:18px 26px 34px;">
                <h1 style="margin:0 0 10px;color:#142A52;font-size:32px;line-height:1.02;font-weight:900;font-family:'Arial Rounded MT Bold','Trebuchet MS',Arial,Helvetica,sans-serif;letter-spacing:-0.02em;">${escapeHtml(title)}</h1>
                <p style="margin:0 0 22px;color:#6a6459;font-size:17px;line-height:1.5;">${escapeHtml(intro)}</p>
                ${body}
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

/** Send one Mailgun message. */
async function sendMailgunMessage(message: MailMessage): Promise<MailgunSendResult> {
  const key = process.env.MAILGUN_API_KEY;
  const domain = process.env.MAILGUN_DOMAIN;
  // Default US host; EU accounts override via MAILGUN_HOST.
  const host = process.env.MAILGUN_HOST || "https://api.mailgun.net";
  const from = process.env.CONTACT_FROM_EMAIL;

  if (!key || !domain || !from) {
    return { ok: false, message: "Mailgun is not configured." };
  }

  const payload: Record<string, string> = {
    from,
    to: message.to,
    subject: message.subject,
    text: message.text,
    html: message.html,
  };
  if (message.replyTo) payload["h:Reply-To"] = message.replyTo;

  try {
    const res = await fetch(`${host}/v3/${domain}/messages`, {
      method: "POST",
      headers: {
        Authorization: "Basic " + Buffer.from(`api:${key}`).toString("base64"),
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams(payload).toString(),
    });

    if (!res.ok) {
      return { ok: false, message: `Mailgun error (${res.status}).` };
    }

    const json = (await res.json().catch(() => ({}))) as { id?: string };
    return { ok: true, ids: json.id ? [json.id] : [] };
  } catch {
    return { ok: false, message: "Network error contacting Mailgun." };
  }
}

/** Build the internal/admin notification email. */
function adminEmail(input: ContactEmailInput): MailMessage {
  const name = clean(input.name);
  const company = input.company ? clean(input.company) : "";
  const to = process.env.CONTACT_TO_EMAIL ?? "";
  const html = emailShell(
    "New project inquiry",
    `${name} just submitted the Comet Castle contact form.`,
    `<div style="color:#142A52;font-size:16px;line-height:1.6;">
       <p style="margin:0 0 8px;"><strong style="font-weight:900;color:#142A52;">Name:</strong> ${escapeHtml(name)}</p>
       <p style="margin:0 0 8px;"><strong style="font-weight:900;color:#142A52;">Email:</strong> <a href="mailto:${escapeHtml(input.email)}" style="color:#0E7FD4;font-weight:800;">${escapeHtml(input.email)}</a></p>
       ${company ? `<p style="margin:0 0 18px;"><strong style="font-weight:900;color:#142A52;">Company:</strong> ${escapeHtml(company)}</p>` : ""}
       <p style="margin:18px 0 8px;"><strong style="font-weight:900;color:#142A52;">Message:</strong></p>
       <p style="margin:0;color:#142A52;">${formatLines(input.message)}</p>
     </div>
     <p style="margin:24px 0 0;"><a href="mailto:${escapeHtml(input.email)}" style="display:inline-block;background:#D80D46;color:#ffffff;text-decoration:none;font-weight:900;padding:13px 20px;border-radius:14px;box-shadow:0 5px 0 #a80835;">Reply to ${escapeHtml(name)} →</a></p>`,
  );

  const text = [
    `New website inquiry from ${name}`,
    "",
    `Name: ${name}`,
    company ? `Company: ${company}` : null,
    `Email: ${input.email}`,
    "",
    input.message,
  ]
    .filter((line) => line !== null)
    .join("\n");

  return {
    to,
    replyTo: input.email,
    subject: `New website inquiry from ${name}`,
    text,
    html,
  };
}

/** Build the customer acknowledgement email. */
function customerEmail(input: ContactEmailInput): MailMessage {
  const name = clean(input.name);
  const to = input.email;
  const contactEmail = process.env.CONTACT_TO_EMAIL ?? "hello@cometcastle.ca";
  const html = emailShell(
    "We received your message",
    "Thanks for reaching out — we’ll read through your note and reply within a day.",
    `<p style="margin:0 0 10px;color:#142A52;font-size:17px;line-height:1.55;font-weight:800;">Hi ${escapeHtml(name)},</p>
     <p style="margin:0 0 12px;color:#142A52;font-size:16px;line-height:1.55;">Your message made it safely to Comet Castle. We’ll take a look and get back to you soon.</p>
     <p style="margin:0 0 22px;color:#6a6459;font-size:16px;line-height:1.55;">If you need to add anything, just reply to this email or write us at <a href="mailto:${escapeHtml(contactEmail)}" style="color:#0E7FD4;font-weight:900;">${escapeHtml(contactEmail)}</a>.</p>
     <p style="margin:0;color:#6a6459;font-size:14px;line-height:1.5;">Here’s a copy of what you sent:</p>
     <div style="margin-top:10px;background:#ffffff;border:2px solid #ece7db;border-radius:16px;padding:16px;color:#142A52;font-size:15px;line-height:1.55;">${formatLines(input.message)}</div>`,
  );

  const text = [
    `Hi ${name},`,
    "",
    "Thanks for reaching out — we received your message and will reply within a day.",
    "",
    "Here’s a copy of what you sent:",
    "",
    input.message,
    "",
    `Comet Castle — ${contactEmail}`,
  ].join("\n");

  return {
    to,
    replyTo: contactEmail,
    subject: "We received your Comet Castle message",
    text,
    html,
  };
}

/**
 * Send a contact submission through Mailgun.
 *
 * Sends two branded emails: an internal/admin notification and a customer
 * acknowledgement. Both must succeed for the route to report success.
 *
 * @param input The validated form fields.
 * @returns `{ ok }` on success, or `{ ok: false, message }` on failure.
 */
export async function sendContactEmail(
  input: ContactEmailInput,
): Promise<MailgunSendResult> {
  const to = process.env.CONTACT_TO_EMAIL;
  if (!to || !isMailgunConfigured()) {
    return { ok: false, message: "Mailgun is not configured." };
  }

  const [admin, customer] = await Promise.all([
    sendMailgunMessage(adminEmail(input)),
    sendMailgunMessage(customerEmail(input)),
  ]);

  if (!admin.ok || !customer.ok) {
    return {
      ok: false,
      message: admin.message ?? customer.message ?? "Mailgun send failed.",
    };
  }

  return { ok: true, ids: [...(admin.ids ?? []), ...(customer.ids ?? [])] };
}
