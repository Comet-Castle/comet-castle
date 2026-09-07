# Tech stack

## Purpose

Record the project's chosen technologies and the rationale behind them so future changes stay intentional.

## Decisions

| Concern    | Choice                                                                            |
| ---------- | --------------------------------------------------------------------------------- |
| Framework  | **Next.js 16** App Router with **React 19**                                       |
| Language   | **TypeScript** in strict mode                                                     |
| Styling    | **Tailwind CSS v4** with `@theme` tokens in `app/globals.css`                     |
| Animation  | **Motion** (`motion`, a.k.a. Framer Motion)                                       |
| Physics    | **Matter.js** for the hero word-toss interaction                                  |
| Confetti   | **canvas-confetti** for lightweight click bursts                                  |
| Fonts      | **next/font** with Google Fonts: `Baloo 2` for display, `Hanken Grotesk` for body |
| Validation | **zod** shared between client and server form handling                            |
| Email      | **Mailgun** via server-side API calls only                                        |
| Anti-spam  | **Cloudflare Turnstile**, honeypot, and lightweight rate limiting                 |
| Quality    | ESLint and Prettier                                                               |
| Hosting    | **Vercel**                                                                        |

## Rationale

- Motion is React-first and works well with Server Components when isolated in client islands.
- Tailwind v4 keeps the bold design system cheap to express through shared tokens and utilities.
- `next/font` avoids render-blocking external font CSS and keeps font loading inside the framework.
- The site intentionally avoids a CMS; copy and project data live in `lib/content.ts`.
- The public site is mostly static. The contact route is the only dynamic/serverless piece.

## Out of scope unless explicitly requested

- A CMS or dynamic content backend.
- i18n / multi-language.
- The branded bouncing-bricks intro loader.
- The comet easter egg interaction.
