import "server-only";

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
  /** Provider message id on success; a short reason on failure. */
  id?: string;
  message?: string;
}

export interface ContactEmailInput {
  name: string;
  email: string;
  company?: string;
  message: string;
}

/** Strip characters that could break email headers/body (newlines, tabs,
 *  angle brackets) and cap length. The HTTP API mostly negates header injection,
 *  but this is belt-and-suspenders for the subject line. */
function clean(s: string): string {
  return s.replace(/[\r\n\t<>]/g, " ").trim().slice(0, 200);
}

/**
 * Send a contact submission through Mailgun.
 *
 * @param input The validated form fields.
 * @returns `{ ok }` on success, or `{ ok: false, message }` on failure.
 */
export async function sendContactEmail(
  input: ContactEmailInput,
): Promise<MailgunSendResult> {
  const name = clean(input.name);
  const company = input.company ? clean(input.company) : "";
  const key = process.env.MAILGUN_API_KEY;
  const domain = process.env.MAILGUN_DOMAIN;
  // Default US host; EU accounts override via MAILGUN_HOST.
  const host = process.env.MAILGUN_HOST || "https://api.mailgun.net";
  const to = process.env.CONTACT_TO_EMAIL;
  const from = process.env.CONTACT_FROM_EMAIL;

  if (!key || !domain || !to || !from) {
    return { ok: false, message: "Mailgun is not configured." };
  }

  const subject = `New website inquiry from ${name}`;
  const text = [
    `Name: ${name}`,
    company ? `Company: ${company}` : null,
    `Email: ${input.email}`,
    "",
    input.message,
  ]
    .filter((line) => line !== null)
    .join("\n");

  try {
    const res = await fetch(`${host}/v3/${domain}/messages`, {
      method: "POST",
      headers: {
        Authorization: "Basic " + Buffer.from(`api:${key}`).toString("base64"),
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        from,
        to,
        "h:Reply-To": input.email,
        subject,
        text,
      }).toString(),
    });

    if (!res.ok) {
      return { ok: false, message: `Mailgun error (${res.status}).` };
    }

    const json = (await res.json().catch(() => ({}))) as { id?: string };
    return { ok: true, id: json.id };
  } catch {
    return { ok: false, message: "Network error contacting Mailgun." };
  }
}
