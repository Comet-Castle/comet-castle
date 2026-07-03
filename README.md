# Comet Castle

Marketing site for **Comet Castle** — a boutique web studio ("Websites built brick by brick.").

A faithful, modern rebuild of `mockup.html` as a **Next.js 16** (App Router) app with
**TypeScript**, **Tailwind CSS v4**, and **Motion (Framer Motion)**. Static, hardcoded
content (no CMS). The contact form is powered by the **Mailgun API**. Built to deploy on
**Vercel**.

**Production domain:** <https://cometcastle.ca> · **Contact:** hello@cometcastle.ca ·
**Portfolio:** Concept Wraps, 3D Vector, adrianbradley.ca (data-driven — see AGENTS §3 to add more).

## Quick start

```bash
npm install
npm run dev      # http://localhost:3000
```

### Environment (for the contact form only)

Copy `.env.example` to `.env.local` and fill in your Mailgun credentials:

```bash
cp .env.example .env.local
```

| Variable              | Description                                  |
| --------------------- | -------------------------------------------- |
| `MAILGUN_API_KEY`     | Mailgun private API key (`key-...`)          |
| `MAILGUN_DOMAIN`      | Verified sending domain (`mg.example.com`)   |
| `MAILGUN_HOST`         | Optional — `https://api.eu.mailgun.net` for EU accounts (US default) |
| `CONTACT_TO_EMAIL`    | Inbox that receives submissions              |
| `CONTACT_FROM_EMAIL`  | `Comet Castle <hello@yourdomain.com>`        |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Cloudflare Turnstile **site key** (public; renders the widget) |
| `TURNSTILE_SECRET_KEY` | Cloudflare Turnstile **secret** (server-side verification) |

> See [`docs/MAILGUN.md`](./docs/MAILGUN.md) for Mailgun domain setup. In dev with no keys
> set, the form logs submissions and skips Turnstile (see AGENTS §8).

## Project layout

```
app/          # Next.js App Router (routes, layout, API route, sitemap/robots)
components/   # UI, sections, and interaction components
lib/          # Content, hooks, validation, Mailgun client
public/       # Static assets
reference/    # Original mockup (source of truth for design)
```

## Reference

- `reference/mockup.html` — the original bundled mockup (**source of truth** for design).
- `reference/extracted.html` — a decoded, readable copy of the mockup's inner HTML/JS.

## Documentation

- [`AGENTS.md`](./AGENTS.md) — project conventions, stack, and how to work in this repo.
- [`PLAN.md`](./PLAN.md) — incremental, step-by-step build plan.
- [`docs/MAILGUN.md`](./docs/MAILGUN.md) — Mailgun domain verification & env configuration.

## Performance & accessibility

- The page is statically prerendered (`/` is `○ Static`); only `/api/contact` is dynamic.
- Interactive pieces are **client islands** (`components/interactions/*`, `ContactForm`,
  `Hero`); section/layout components stay Server Components. **Motion** is the main client
  cost — a candidate for future code-splitting.
- Every animation degrades under `prefers-reduced-motion`; signature toys (hero toss,
  drag/snap blocks, confetti) are **desktop-pointer-only**, with static fallbacks elsewhere.
- WCAG AA contrast verified for body/secondary text; the carousel has a live slide
  announcement; skip link + landmarks are in place.
- **Security headers** (CSP, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`,
  `Permissions-Policy`) are set via `next.config.ts`. The contact route rate-limits
  (Upstash Redis when configured, else in-memory).

## Deployment (Vercel)

1. Push to GitHub and import the repo at <https://vercel.com/new>.
2. Framework preset: **Next.js** (auto-detected). No build overrides needed.
3. Add the env vars from `.env.example` (Mailgun + Turnstile) under **Project → Settings →
   Environment Variables**.
4. Deploy. Verify the build is green and that `/`, `/sitemap.xml`, `/robots.txt`, and
   `/opengraph-image` respond.
5. Submit the contact form in production and confirm the email arrives (check spam on the
   first send).
6. Point `cometcastle.ca` at Vercel (**Settings → Domains** + update DNS at the registrar).
7. Run a production Lighthouse pass (target ≥ 95 for Accessibility / Best Practices / SEO).

## Scripts

| Command           | Description                          |
| ----------------- | ------------------------------------ |
| `npm run dev`     | Start the dev server                 |
| `npm run build`   | Production build                     |
| `npm run start`   | Run the production build             |
| `npm run lint`    | ESLint                               |
