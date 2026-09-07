# AGENTS.md

> Concise operating manual for humans and AI agents working on Comet Castle. Keep durable detail in [`docs/`](./docs/); keep this file short and action-oriented.

## Project snapshot

Comet Castle is a marketing site for a boutique web studio. It is a faithful, modern Next.js rebuild of [`reference/mockup.html`](./reference/mockup.html), with the decoded reference at [`reference/extracted.html`](./reference/extracted.html).

Key facts:

- Production domain: `https://cometcastle.ca`.
- Contact email: `hello@cometcastle.ca`.
- Current portfolio: `Concept Wraps`, `3D Vector`, and `adrianbradley.ca`.
- No CMS. Copy and project data live in `lib/content.ts`.
- Mostly static site; the contact form is the dynamic serverless piece.
- Hosting target: Vercel.

## Read first

Before making changes, use the relevant docs:

- [`docs/README.md`](./docs/README.md) — documentation map and organization rules.
- [`docs/brand/`](./docs/brand/) — design language, palette, typography, voice, and motion principles.
- [`docs/maintainability/tech-stack.md`](./docs/maintainability/tech-stack.md) — stack decisions.
- [`docs/maintainability/component-architecture.md`](./docs/maintainability/component-architecture.md) — where code belongs.
- [`docs/maintainability/content-management.md`](./docs/maintainability/content-management.md) — copy and portfolio source-of-truth rules.
- [`docs/maintainability/coding-practices.md`](./docs/maintainability/coding-practices.md) — TypeScript and review standards.
- [`docs/maintainability/accessibility.md`](./docs/maintainability/accessibility.md) — required a11y and reduced-motion behavior.
- [`docs/maintainability/tooling.md`](./docs/maintainability/tooling.md) — linting, formatting, and build commands.
- [`docs/maintainability/performance.md`](./docs/maintainability/performance.md) — performance budget.
- [`docs/seo/`](./docs/seo/) — metadata, structured data, and discoverability.
- [`docs/operations/`](./docs/operations/) — env vars, Mailgun, Turnstile, deployment/runbook material.
- [`docs/features/`](./docs/features/) — complex shipped feature specs, including hero physics and interactions.
- [`docs/plans/`](./docs/plans/) — active/planned/implemented/archived work plans.

## Non-negotiables

- Preserve the mockup's neobrutalist/toy-block design language unless the user explicitly changes direction.
- Put all marketing copy and portfolio data in `lib/content.ts`; do not hardcode copy in components.
- Keep section/layout components server-rendered by default; add `'use client'` only for interactive islands.
- Use shared primitives and tokens instead of reimplementing brick shadows, palette values, or animation constants inline.
- Treat accessibility as a first-class requirement. Interactions are progressive enhancement; touch and reduced-motion paths must remain complete and usable.
- Keep secrets out of git. Mailgun and Turnstile are server-side concerns except for the public Turnstile site key.
- Add/update docs when a durable decision, workflow, architecture, or feature behavior changes.

## Common commands

```bash
npm run dev
npm run format:check
npm run lint
npm run build
npm run check
```

`npm run build` currently uses Next's webpack builder; see [`docs/maintainability/tooling.md`](./docs/maintainability/tooling.md).

## Useful references

- Original design: [`reference/mockup.html`](./reference/mockup.html).
- Decoded interaction source: [`reference/extracted.html`](./reference/extracted.html).
- Motion docs: <https://motion.dev>.
- Tailwind CSS docs: <https://tailwindcss.com>.
- Mailgun JS: <https://www.npmjs.com/package/mailgun.js>.
