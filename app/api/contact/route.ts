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

/**
 * POST /api/contact
 *
 * Pipeline: parse JSON → honeypot (silent 200 for bots) → zod validate →
 * Turnstile verify (if configured) → rate limit → Mailgun send → JSON result.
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
    return NextResponse.json(
      { ok: false, message: "Invalid request body." },
      { status: 400 },
    );
  }

  // 2) Honeypot — silently "succeed" for bots that filled the hidden field.
  if (
    body &&
    typeof body === "object" &&
    (body as Record<string, unknown>).website
  ) {
    return NextResponse.json({ ok: true });
  }

  // 3) Validate.
  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0]?.toString();
      if (key && !fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return NextResponse.json({ ok: false, fieldErrors }, { status: 400 });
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
      return NextResponse.json(
        { ok: false, message: "Spam check failed — please retry." },
        { status: 400 },
      );
    }
  }

  // 5) Rate limit.
  if (rateLimited(clientIp(req))) {
    return NextResponse.json(
      { ok: false, message: "Too many submissions. Please try again shortly." },
      { status: 429 },
    );
  }

  // 6) Send via Mailgun (dev fallback when unconfigured).
  if (!isMailgunConfigured()) {
    if (process.env.NODE_ENV !== "production") {
      console.log("[contact] dev mode (Mailgun not configured):", input);
      return NextResponse.json({ ok: true });
    }
    return NextResponse.json(
      { ok: false, message: "Email service is not configured." },
      { status: 500 },
    );
  }

  const result = await sendContactEmail(input);
  if (!result.ok) {
    return NextResponse.json(
      { ok: false, message: "Couldn't send your message — please email us directly." },
      { status: 502 },
    );
  }
  return NextResponse.json({ ok: true });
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
