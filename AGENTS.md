# AGENTS.md

> Operating manual for humans and AI agents working on the Comet Castle codebase.
> Read this before making changes. The step-by-step build lives in [`PLAN.md`](./PLAN.md).

## 1. What this project is

A marketing site for **Comet Castle**, a boutique web studio. Tagline: _"Boutique web
studio."_ It is a faithful, modern rebuild of the static mockup at
[`reference/mockup.html`](./reference/mockup.html) (the **source of truth** for the design),
rebuilt on Next.js. The design language is **neobrutalist / toy-block (LEGO-like)**: cream
"paper" backgrounds, bold rounded display type, hard offset shadows that read as 3D bricks,
a primary triad of blue/red/yellow, hand-drawn wavy seams, and playful confetti.

**Project facts**

- **Production domain:** `https://cometcastle.ca` (owned) → use as canonical + OpenGraph URL.
- **Contact email:** `hello@cometcastle.ca` (live).
- **Portfolio (real, easy to extend — see §3):** `Concept Wraps` (WordPress), `3D Vector` (WordPress), `adrianbradley.ca` (React). _Harbour & Co and Northlight are NOT used._
- **Mailgun:** credentials deferred; use sandbox/mock for dev until real keys are supplied.

- **No CMS.** All copy and data is hardcoded in a single source-of-truth module (`lib/content.ts`).
- **Static content** with a single dynamic piece: the contact form, sent through the **Mailgun API**.
- **Hosting target:** Vercel (free/low cost). The site is almost entirely static; only the form
  uses a serverless function.

## 2. Tech stack (decided)

| Concern        | Choice                                                        |
| -------------- | ------------------------------------------------------------ |
| Framework      | **Next.js 16** (App Router), **React 19**                     |
| Language       | **TypeScript** (strict)                                       |
| Styling        | **Tailwind CSS v4** (`@theme` tokens in `app/globals.css`)    |
| Animation      | **Motion** (`motion` package, a.k.a. Framer Motion)           |
| Confetti       | **canvas-confetti** (lightweight, for click bursts)           |
| Fonts          | **next/font** — Google Fonts: `Baloo 2` (display), `Hanken Grotesk` (body) |
| Form validation| **zod** (shared schema, client + server)                      |
| Email          | **Mailgun** via `mailgun.js` (already configured), called from a Next.js Route Handler |
| Anti-spam      | **Cloudflare Turnstile** + honeypot (keys via env)            |
| Quality        | ESLint, Prettier                                              |
| Deploy         | **Vercel**                                                    |

> Rationale: Motion is React-first and SSR-friendly; Tailwind v4 keeps the bold design system
> (hard shadows, rounded blocks) cheap to express; next/font eliminates render-blocking font
> CSS. We deliberately **did not** add analytics, a branded loader, or the easter egg
> (see _Out of scope_).

## 3. Directory structure

```
app/
  layout.tsx            # Root layout: <html>, fonts, metadata, global providers
  page.tsx              # Composes the page sections in order
  globals.css           # Tailwind v4 import + @theme design tokens + base layer
  api/
    contact/route.ts    # POST handler: validate -> Mailgun -> JSON response
  sitemap.ts            # Static sitemap
  robots.ts             # robots.txt
components/
  layout/               # SiteHeader, SiteFooter
  sections/             # Hero, Work, Ticker, HowWeBuild, Contact (page-level)
  interactions/         # TossHeading, WorkCarousel, BlockStage, WaveComet,
                        #   Marquee, SprinkleField, ConfettiBurst, ScrollReveal
  ui/                   # Primitives: Brick, SectionLabel, etc.
lib/
  content.ts            # ⭐ All hardcoded copy/data (single source of truth)
  hooks/                # useReducedMotion, useTossPhysics, useMounted, etc.
  mailgun.ts            # Mailgun client wrapper (server-only)
  validation.ts         # zod contact schema
  constants.ts          # Brand colors, timings, breakpoints
types/                  # Shared TS types
public/                 # favicon, og images, static assets
reference/              # Original mockup + decoded copy (READ ONLY)
```

### Copy is provisional — edit it in ONE place

**All site copy is a work-in-progress.** It lives **only** in `lib/content.ts` (brand strings, hero
words, section headings/blurbs, ticker words, the "how we build" blocks, contact + footer text,
and the `projects` array). Nothing is hardcoded inside components. Consequences:

- Revising wording is a single-file change — components re-render automatically.
- Never sprinkle placeholder copy into JSX. If a value isn't decided yet, put a clearly-marked
  `// TODO(copy)` sentinel in `lib/content.ts` and reference it, so nothing ships as a literal.
- When copy is final, no component or styling work is needed — just update `lib/content.ts`.

### Componentization rules

- **One concern per component.** Sections own layout; interactions own behavior; `ui/` owns
  reusable primitives.
- **`'use client'` only where required** (anything using hooks/state/Motion/drag). Keep section
  wrappers as Server Components where possible and isolate the interactive island.
- **No hardcoded copy inside components.** Pull all text/data from `lib/content.ts`.
- **Hardcoded magic numbers for animation** (durations, easings, gravity) live in
  `lib/constants.ts`, not inline.

### Projects registry — easy to extend ⭐

The portfolio is **data-driven** so adding a new site is a one-entry change — no component
edits required. It lives in `lib/content.ts` as a typed array:

```ts
export type Project = {
  id: string;        // stable kebab-case id (React key + carousel index)
  name: string;      // shown in the browser caption + grid card
  tech: string;      // badge label: "WordPress" | "React" | "Next.js" | ...
  url: string;       // live URL, no protocol (e.g. "adrianbradley.ca")
  accent: "blue" | "red" | "yellow"; // brand triad — drives splash + traffic lights
  tagline?: string;  // optional one-liner for the grid card
};

export const projects: Project[] = [
  { id: "concept-wraps",  name: "Concept Wraps",   tech: "WordPress", url: "conceptwraps.ca",  accent: "blue"   },
  { id: "3d-vector",      name: "3D Vector",       tech: "WordPress", url: "3dvector.store",    accent: "red"    },
  { id: "adrian-bradley", name: "adrianbradley.ca", tech: "React",     url: "adrianbradley.ca", accent: "yellow" },
  // ➕ To add a site: copy one entry above, edit the fields, save. Done.
];
```

Everything that renders projects — the carousel (slides, dots, auto-advance), the mobile/no-JS
grid, the URL pill, the traffic-light colors — maps over `projects`, so a new entry appears
automatically everywhere. **To add a project:**

1. Open `lib/content.ts`.
2. Copy an existing object in `projects` and change `id` / `name` / `tech` / `url` / `accent`.
3. Save. That's it — no other files need touching.

Notes: `accent` must be one of the brand triad (`blue`/`red`/`yellow`); add a token in
`app/globals.css` first if you truly need a fourth. Real screenshots can be added per project
later (e.g. an `image` field rendered inside `BrowserFrame`).

## 4. Design tokens

Defined once in `app/globals.css` via Tailwind v4's `@theme`. Brand palette:

| Token        | Hex       | Use                         |
| ------------ | --------- | --------------------------- |
| `cream`      | `#FCFBF7` | Page background (paper)      |
| `sand`       | `#F4EDDE` | Work section background      |
| `navy`       | `#142A52` | Dark sections, body text     |
| `blue`       | `#0E7FD4` | Primary accent (CTA, links)  |
| `blue-shadow`| `#0A5FA8` | Blue brick shadow            |
| `red`        | `#D80D46` | Secondary accent             |
| `red-shadow` | `#a80835` | Red brick shadow             |
| `yellow`     | `#FDB913` | Tertiary accent              |
| `yellow-shadow`| `#c9950c` | Yellow brick shadow        |
| `green`      | `#1F8A5B` | Success state                |

Display font: **Baloo 2** (800/700). Body font: **Hanken Grotesk** (500/600/700).

**The "brick" effect** (signature look): a hard, zero-blur offset `box-shadow` under rounded
rectangles, with `:hover`/`:active` translating the element toward its shadow. Implement once as
a reusable `Brick` component / utility, parameterized by color (`--sh` shadow var). Never
re-implement the shadow math per button.

## 5. Coding standards

- **TypeScript strict.** No `any` without a justification comment. Prefer `unknown` + narrowing.
- **Doc blocks (TSDoc) on every exported function/component**, including params and returns.
  Document non-obvious logic inline with `//` comments — especially the ported physics/animation
  math (see §7).
- **Named exports** for components. Default exports only where Next.js requires them (pages/layouts).
- **Accessibility is a first-class requirement**, not a final pass (see §6).
- **Run `npm run lint` before committing.** Fix all warnings.
- **Commits:** conventional, e.g. `feat(hero): add toss-physics heading`, `fix(contact): handle Mailgun timeout`.

## 6. Accessibility (required)

This site is animation- and interaction-heavy, so a11y must be deliberate:

- **Interaction philosophy (DECIDED): progressive enhancement.** Semantic content — the `<h1>`
  text, the "how we build" blocks, all copy — always renders and stays SEO/AT-readable. Motion
  only applies CSS transforms; it never removes text from the DOM. The playful layer (hero
  word-toss, drag-snap blocks, confetti, carousel auto-advance) is an enhancement the page is
  complete and usable without.
- **Toys are desktop-pointer-only.** The free-drag toys activate **only** on pointer (mouse)
  desktop devices with motion allowed. On **touch devices** and under **`prefers-reduced-motion`**
  they are disabled entirely (static fallback) via a shared `useReducedMotion()` hook + a
  `(pointer: coarse)` media check. On touch devices also **hide the interaction cues** ("✦ grab
  the words & toss them", "drag me — snap us together", the "Rebuild the hero" button) — don't
  just disable the behavior, remove the invitation.
- **Keyboard**: all real controls (nav links, carousel prev/next + dots, the form + submit) are
  fully keyboard-operable with visible focus. The free-drag toys are **not** keyboard-focusable
  and intentionally have no keyboard alternative — static content is the accessible baseline.
- **Semantics**: use `<header>`, `<nav>`, `<main>`, `<section>`, `<footer>`, real `<form>` and
  `<button>`/`<a>` elements. One `<h1>`; logical heading order.
- **ARIA & labels**: label every form control, give the carousel `role="region"` with an
  accessible name, mark live regions where state changes (e.g., form status).
- **Focus**: visible focus rings; never remove `:focus-visible` outlines.
- **Color contrast**: the cream/navy/muted-grey text must meet WCAG AA. Verify muted greys.
- **Confetti** is decorative and must be `aria-hidden` and disabled under reduced motion.

## 7. Porting the bespoke interactions (reference notes)

`reference/extracted.html` contains the original vanilla-JS implementations. These four are
non-trivial — port carefully and **comment the math**:

1. **Hero physics (`useTossPhysics`)** — SHIPPED, and evolved past the original mockup.
   The custom rAF hook was **replaced with a Matter.js engine** (revision 14) so words are
   real rigid bodies that collide with page elements (any `[data-toss-collider]`), not just
   viewport edges, plus a "physics playground" (game mode, gravity/bounce sliders, a physics
   bomb). The DOM words remain the visual layer only. **See
   [`docs/HERO_PHYSICS.md`](./docs/HERO_PHYSICS.md) for the full, current spec** (page-coordinate
   sim, ink-fit body sizing, grab-point pin, anti-tunnelling, colliders, playground controls,
   hook API). The mockup's `_setupHeroToss` constants (`G=2600`, `REST=0.42`, `FLOOR_PAD=8`)
   are historical. **Reduced motion / touch:** the hook no-ops; the heading is static text.

2. **`WaveComet`** — `_setupWaveComet`. An SVG path is built from `y(t) = 33 + 13·sin(πt·3.2) −
   8·sin(πt·6.1+1.1)` across N=72 points; the seam is drawn with `stroke-dashoffset` animation
   and cycles colors every `draw(2600)+hold(900)` ms. Two stacked paths swap roles (committed vs.
   leading color). Port as a self-contained client component.

3. **`WorkCarousel` (splash transition)** — `_setupCarousels`. On slide change: browser chrome
   (traffic dots, URL pill, pagination dots) scales out, a curvy "paint wall" sweeps across to
   cover, the slide swaps, the wall peels away, then chrome rebuilds staggered and the company
   name drops in last; the URL pill types character-by-character. Auto-advances every 4200ms,
   pauses on hover, resets on interaction. Use Motion sequences/timelines.

4. **`BlockStage` (drag + snap)** — `_setupBlocks`. Blocks drag within the stage; on release they
   snap to neighbors within a 50px threshold (aligning edges) or to an 8px grid. Dragging raises
   z-index, scales up, and adds a drop shadow. Use Motion `drag` constrained to the stage bounds
   plus the snap logic in `onDragEnd`.

Also port (simpler): `SprinkleField` (floating dots), `ConfettiBurst` (canvas-confetti on
interactive clicks), `ScrollReveal` (Motion `whileInView`), `Marquee` (CSS animation).

## 8. Environment, Mailgun & anti-spam

Secrets live in `.env.local` (dev) and Vercel project env vars (prod). **Never commit secrets.**

- **Mailgun is already configured** (sending domain + DNS verified). We only integrate the API:
  `mailgun.js`, called server-side from the contact Route Handler (`app/api/contact/route.ts`) —
  the only place it's used. It must `import "server-only"`, validate input with the shared zod
  schema, and never expose the API key to the client.
- **Anti-spam (decided): honeypot + Cloudflare Turnstile.** The Turnstile **site key** is public
  (exposed to the client via `NEXT_PUBLIC_TURNSTILE_SITE_KEY`); the **secret** is server-only
  (`TURNSTILE_SECRET_KEY`). Verify the token server-side before sending. Add a lightweight
  **rate limit** (in-memory; note it's per-instance on serverless) to discourage abuse within
  Vercel free limits.
- **Backup storage: email-only at launch.** Submissions are delivered by email only. An optional
  Upstash Redis backup can be wired in later if lost-email resilience is wanted.
- Validate and return **structured JSON errors** for the form to render inline.

## 9. Performance budget

- Use `next/image` for any raster art; prefer SVG/CSS for the decorative shapes (they're vectors).
- Fonts via `next/font` (self-hosted, subset, `display: swap`).
- Keep client JS small: ship interactive components as islands; don't make whole sections client.
- Lazy-mount heavy interaction components after first paint where sensible.
- Target Lighthouse ≥ 95 on Performance/Accessibility/Best Practices/SEO for the static page.

## 10. Out of scope (not building unless asked)

- Analytics (Vercel Analytics).
- The branded bouncing-bricks intro loader.
- The "easter egg" comet interaction.
- A CMS / dynamic content.
- i18n / multi-language.

## 11. Useful references

- The original implementation of every interaction is in
  [`reference/extracted.html`](./reference/extracted.html) — read the corresponding `_setup*`
  method before porting.
- Motion docs: <https://motion.dev>. Tailwind v4: <https://tailwindcss.com>. Mailgun JS:
  <https://www.npmjs.com/package/mailgun.js>.
