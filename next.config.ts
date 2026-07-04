import type { NextConfig } from "next";

/**
 * Content-Security-Policy.
 *
 * Nonce-free (uses 'unsafe-inline' for scripts/styles) so it's compatible with
 * Next's statically-prerendered pages (a per-request nonce would force dynamic
 * rendering). It still meaningfully restricts everything else: frames,
 * connections, images/fonts, form actions, and object embeds. Turnstile
 * (Cloudflare) is allow-listed for script/frame/connect.
 *
 * Note: React needs `eval()` in DEV mode (stack reconstruction), so
 * 'unsafe-eval' is added to script-src only outside production. Production
 * builds never use eval.
 */
const scriptSrc =
  process.env.NODE_ENV === "production"
    ? "'self' 'unsafe-inline' https://challenges.cloudflare.com"
    : "'self' 'unsafe-inline' 'unsafe-eval' https://challenges.cloudflare.com";

const csp = [
  "default-src 'self'",
  `script-src ${scriptSrc}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self' https://challenges.cloudflare.com",
  "frame-src 'self' https://challenges.cloudflare.com",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "object-src 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
};

export default nextConfig;
