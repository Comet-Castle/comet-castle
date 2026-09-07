# Environment and secrets

## Purpose

Document environment-variable expectations for local development, Vercel, Mailgun, Turnstile, and rate limiting.

## Secret handling

- Secrets live in `.env.local` for local development and in Vercel project environment variables for production.
- Never commit real secrets.
- Public browser-exposed values must use `NEXT_PUBLIC_`; server secrets must not.

## Contact form services

The contact form is the only dynamic feature. It uses:

- Mailgun for email delivery.
- Cloudflare Turnstile for anti-spam verification.
- A honeypot field.
- Rate limiting, using Upstash Redis when configured and in-memory fallback otherwise.

## Mailgun

Mailgun is configured server-side only. The route handler must validate input, avoid leaking API keys, and return structured JSON errors for the form UI.

See [`mailgun.md`](./mailgun.md) for domain and delivery setup.

## Turnstile

- `NEXT_PUBLIC_TURNSTILE_SITE_KEY` is public and renders the widget.
- `TURNSTILE_SECRET_KEY` is server-only and verifies tokens before email is sent.
- Local development may skip Turnstile when keys are absent.

## Rate limiting

- Prefer Upstash Redis for distributed production rate limiting.
- Without Upstash, the in-memory limiter is per serverless instance and resets on cold start.

## Backup storage

Launch scope is email-only. Optional Upstash Redis backup storage can be added later if lost-email resilience is needed.
