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

## Scripts

| Command           | Description                          |
| ----------------- | ------------------------------------ |
| `npm run dev`     | Start the dev server                 |
| `npm run build`   | Production build                     |
| `npm run start`   | Run the production build             |
| `npm run lint`    | ESLint                               |
