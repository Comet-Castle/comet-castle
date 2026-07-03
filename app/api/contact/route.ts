import { NextResponse } from "next/server";
import { contactSchema } from "@/lib/validation";
import { isMailgunConfigured, sendContactEmail } from "@/lib/mailgun";

// mailgun fetch + Buffer need the Node runtime (not Edge).
export const runtime = "nodejs";

/** In-memory rate limiting (per serverless instance). NOTE: resets on cold
 *  start and doesn't share state across instances — a lightweight first line of
 *  defense; Turnstile is the real spam gate. */
const RATE_LIMIT = 5;
const RATE_WINDOW = 10 * 60 * 1000; // 10 minutes
const hits = new Map<string, { count: number; first: number }>();

/** Extract the client IP from the Vercel-provided forwarded-for header. */
function clientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  return (fwd?.split(",")[0] ?? "unknown").trim();
}

/** Record a hit and return true if the IP exceeds the limit within the window. */
function rateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = hits.get(ip);
  if (!entry || now - entry.first > RATE_WINDOW) {
    hits.set(ip, { count: 1, first: now });
    return false;
  }
  entry.count += 1;
  return entry.count > RATE_LIMIT;
}

/** True when the caller is a browser navigating (no-JS), vs our fetch (JSON). */
function wantsHtml(req: Request): boolean {
  return (req.headers.get("accept") ?? "").includes("text/html");
}

/** Escape text for safe interpolation into the HTML fallback page. */
function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Branded HTML page for no-JS submissions (success or error). */
function htmlPage(ok: boolean, message: string, fieldErrors: Record<string, string>): Response {
  const title = ok ? "Thanks — message sent" : "Couldn't send your message";
  const detail = ok
    ? "<p>We&rsquo;ve got it. We reply within a day &mdash; usually much faster.</p>"
    : fieldErrors && Object.keys(fieldErrors).length
      ? `<ul>${Object.values(fieldErrors)
          .map((m) => `<li>${escapeHtml(m)}</li>`)
          .join("")}</ul>`
      : `<p>${escapeHtml(message)}</p>`;
  const status = ok ? 200 : 400;
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)} &mdash; Comet Castle</title>
<style>
  body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;
    background:#FCFBF7;color:#142A52;font-family:system-ui,sans-serif;text-align:center;padding:24px}
  .card{background:#fff;border-radius:24px;padding:40px;max-width:440px;
    box-shadow:0 14px 0 #e6e1d6,0 30px 46px -22px rgba(0,0,0,.22)}
  h1{font-size:30px;margin:0 0 12px}
  p,li{font-size:17px;line-height:1.5;color:#6a6459;margin:6px 0}
  ul{padding-left:1.2em;text-align:left}
  a{display:inline-block;margin-top:18px;background:#0E7FD4;color:#fff;text-decoration:none;
    font-weight:700;padding:13px 24px;border-radius:14px;box-shadow:0 6px 0 #0A5FA8}
</style></head><body><main class="card">
<h1>${escapeHtml(title)}</h1>
${detail}
<a href="/#contact">Back to the site</a>
</main></body></html>`;
  return new Response(html, {
    status,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

/** Respond JSON (JS fetch) or HTML (no-JS browser) depending on the Accept header. */
function respond(
  req: Request,
  body: { ok: boolean; message?: string; fieldErrors?: Record<string, string> },
  status: number,
): Response {
  if (wantsHtml(req)) {
    return htmlPage(body.ok, body.message ?? "", body.fieldErrors ?? {});
  }
  return NextResponse.json(body, { status });
}

/**
 * POST /api/contact
 *
 * Pipeline: parse (JSON or form-encoded) → honeypot (silent success for bots)
 * → zod validate → Turnstile verify (if configured) → rate limit → Mailgun send.
 * Returns JSON for the JS fetch, or a branded HTML page for no-JS browsers.
 *
 * In development without Mailgun keys configured, the submission is logged and
 * a success is returned so the UX is testable end-to-end.
 */
export async function POST(req: Request) {
  // 1) Parse — JSON (JS fetch) or form-encoded (no-JS progressive enhancement).
  let body: unknown;
  try {
    const ct = req.headers.get("content-type") ?? "";
    if (ct.includes("application/json")) {
      body = await req.json();
    } else {
      body = Object.fromEntries(new URLSearchParams(await req.text()));
    }
  } catch {
    return respond(req, { ok: false, message: "Invalid request body." }, 400);
  }

  // 2) Honeypot — silently "succeed" for bots that filled the hidden field.
  if (body && typeof body === "object" && (body as Record<string, unknown>).website) {
    return respond(req, { ok: true }, 200);
  }

  // 3) Validate.
  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0]?.toString();
      if (key && !fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return respond(req, { ok: false, fieldErrors }, 400);
  }
  const input = parsed.data;

  // 4) Turnstile (only when the secret is configured — optional in dev).
  const turnstileSecret = process.env.TURNSTILE_SECRET_KEY;
  if (turnstileSecret) {
    const token = (body as Record<string, unknown>)[
      "cf-turnstile-response"
    ] as string | undefined;
    const ok = token ? await verifyTurnstile(token, turnstileSecret, clientIp(req)) : false;
    if (!ok) {
      return respond(req, { ok: false, message: "Spam check failed — please retry." }, 400);
    }
  }

  // 5) Rate limit.
  if (rateLimited(clientIp(req))) {
    return respond(
      req,
      { ok: false, message: "Too many submissions. Please try again shortly." },
      429,
    );
  }

  // 6) Send via Mailgun (dev fallback when unconfigured).
  if (!isMailgunConfigured()) {
    if (process.env.NODE_ENV !== "production") {
      console.log("[contact] dev mode (Mailgun not configured):", input);
      return respond(req, { ok: true }, 200);
    }
    return respond(req, { ok: false, message: "Email service is not configured." }, 500);
  }

  const result = await sendContactEmail(input);
  if (!result.ok) {
    return respond(
      req,
      { ok: false, message: "Couldn't send your message — please email us directly." },
      502,
    );
  }
  return respond(req, { ok: true }, 200);
}

/**
 * Verify a Cloudflare Turnstile token via the siteverify endpoint.
 * @returns true if the token is valid.
 */
async function verifyTurnstile(
  token: string,
  secret: string,
  remoteip: string,
): Promise<boolean> {
  try {
    const res = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ secret, response: token, remoteip }).toString(),
      },
    );
    const data = (await res.json().catch(() => ({}))) as { success?: boolean };
    return data.success === true;
  } catch {
    return false;
  }
}
