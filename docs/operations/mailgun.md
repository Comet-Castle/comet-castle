# Mailgun setup

The contact form (`POST /api/contact`) delivers submissions through the **Mailgun HTTP API**
(no SDK). This guide covers domain verification, env configuration, and the from-address
alignment that keeps mail out of spam.

> Mailgun is already set up for this project — these notes are for reference, local dev, or a
> fresh environment. See [`AGENTS.md` §8](../../AGENTS.md#8-environment-mailgun--anti-spam) for the integration details.

## 1. Add & verify a sending domain

In the Mailgun dashboard, add a sending domain. A dedicated subdomain is recommended:

```
mg.cometcastle.ca
```

Mailgun returns DNS records to add at your DNS/registrar:

| Record                      | Type      | Purpose                                    |
| --------------------------- | --------- | ------------------------------------------ |
| `txt`                       | TXT       | SPF (`v=spf1 include:mailgun.org ~all`)    |
| `<selector>._domainkey.mg…` | TXT/CNAME | DKIM signing                               |
| `mg…`                       | CNAME     | Tracking / DKIM (as Mailgun specifies)     |
| `_dmarc.cometcastle.ca`     | TXT       | DMARC policy (`v=DMARC1; p=quarantine; …`) |

Add all of them and click **Verify** in Mailgun. Wait for DNS to propagate (minutes to hours).

## 2. From-address alignment

The `From` address must be **authorized on the verified domain**. With `mg.cometcastle.ca`
verified, you can either:

- send from `Comet Castle <hello@mg.cometcastle.ca>` (simplest — same domain), or
- keep `Comet Castle <hello@cometcastle.ca>` and **authorize the root domain** for sending in
  Mailgun (Domains → your domain → "Authorized recipients"/domain-level from).

Set this in `CONTACT_FROM_EMAIL`. Submissions are delivered to `CONTACT_TO_EMAIL`.

## 3. Environment variables

Copy `.env.example` → `.env.local` (dev) or set them in **Vercel → Project → Settings →
Environment Variables** (prod):

```bash
MAILGUN_API_KEY=key-xxxxxxxxxxxxxxxx
MAILGUN_DOMAIN=mg.cometcastle.ca
CONTACT_TO_EMAIL=hello@cometcastle.ca
CONTACT_FROM_EMAIL="Comet Castle <hello@cometcastle.ca>"

# Only for EU Mailgun accounts (US is the default):
# MAILGUN_HOST=https://api.eu.mailgun.net
```

## 4. Local dev without keys

If Mailgun isn't configured **and** `NODE_ENV !== "production"`, the route logs the submission
and returns success — so you can test the form UX end-to-end without keys. In production with
no keys it returns a clear "Email service is not configured" error.

## 5. Verify

1. `npm run dev`, fill in the form, submit.
2. Check the inbox (`CONTACT_TO_EMAIL`) — inspect the raw email to confirm SPF/DKIM **pass**.
3. If it lands in spam on the first send, that's common for a fresh domain; it improves as
   reputation builds. DMARC `p=quarantine` + DKIM signing are what move you to the inbox.

## Anti-spam (companion to Mailgun)

The form also uses a honeypot and an optional **Cloudflare Turnstile**. To enable Turnstile,
create a widget at <https://dash.cloudflare.com/?to=/:account/turnstile> and set:

```
NEXT_PUBLIC_TURNSTILE_SITE_KEY=<site key>   # public; renders the widget
TURNSTILE_SECRET_KEY=<secret>               # server-side verification
```

Without these set, Turnstile is skipped (fine for local dev).
