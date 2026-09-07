# Comet Castle — Build Plan

Incremental, step-by-step plan. Each phase ends with a **runnable, reviewable** site and a
checkpoint you can stop at. Read [`AGENTS.md`](../../../AGENTS.md) first for stack/conventions.

> **Source of truth for design:** `reference/mockup.html` (bundled) and the readable
> `reference/extracted.html`. Numbers quoted below come from the original JS — keep them in
> `lib/constants.ts`.

> **Status (2026-07-05):** Phases 0–6 complete & committed — the full site builds clean and is
> deploy-ready. Since then an ongoing **revision pass** (tracked in git history) has layered on
> polish: the Matter.js hero physics + playground ([`docs/features/hero-physics.md`](../../features/hero-physics.md)),
> the SEO/OG pass, and Vercel Analytics + Speed Insights. Remaining real-world items: add Mailgun
>
> - Turnstile keys at deploy time, and swap in real portfolio screenshots.

Legend: ✅ acceptance gate · 🎨 design reference in `extracted.html` · ⚠️ flag/decision needed.

---

## Phase 0 — Repo & tooling foundation

**Goal:** a clean Next.js 16 app that runs, with the design system in place.

**Tasks**

1. Initialize the app: `npx create-next-app@latest . --ts --tailwind --app --eslint --no-src-dir --import-alias "@/*" --use-npm`. Accepts Next 16 / React 19 / Tailwind v4. (Done — see commit history.)
2. Install deps: `npm i motion canvas-confetti zod mailgun.js` and `npm i -D @types/canvas-confetti server-only`.
3. Wire **next/font** for `Baloo 2` (weights 700/800) and `Hanken Grotesk` (500/600/700) in `app/layout.tsx`; expose as CSS variables.
4. Author `app/globals.css`: Tailwind v4 `@import "tailwindcss"` + `@theme` block defining all brand tokens, font families, the **brick shadow** as a reusable utility/effect, and base element styles (body bg/text, `scroll-behavior:smooth`, focus-visible ring).
5. Create the directory skeleton from the component architecture docs (empty folders + `.gitkeep` where needed) and stub files for `lib/constants.ts`, `lib/content.ts`.
6. Replace the scaffolded homepage with a minimal page rendering one `<Brick>` button and one `<SectionLabel>` to prove tokens work.
7. Add `.env.example` with the Mailgun vars from README §Environment, `.prettierrc`, and configure ESLint for strict TS.
8. Tidy: remove default Next assets, set favicon placeholder, add `metadata` defaults in `app/layout.tsx`.

**Files**
`app/layout.tsx`, `app/page.tsx`, `app/globals.css`, `lib/constants.ts`, `lib/content.ts` (stub), `components/ui/Brick.tsx`, `components/ui/SectionLabel.tsx`, `.env.example`, `.prettierrc`, `next.config.ts`.

✅ **Gate:** `npm run dev` shows a cream page with a working brick button + label; `npm run lint` clean; `npm run build` succeeds.

---

## Phase 1 — Static shell & content layer (no animation yet)

**Goal:** the entire page visible and **fully responsive**, statically. Interactions are stubbed
to static equivalents so we can review layout/copy first.

**Tasks**

1. **`lib/content.ts`** — centralize ALL hardcoded content: brand name/emails, nav links, hero
   copy + the tossable words, ticker words, the seven "how we build" blocks (label + subtitle +
   color), contact copy, footer copy. **Projects live in a typed, data-driven `projects` array
   (see [`content-management.md`](../../maintainability/content-management.md) "Portfolio registry") so adding a site is a one-entry copy-paste** — the
   carousel, grid fallback, dots, and auto-advance all derive from `projects.length`. Seed it
   with: `Concept Wraps` (WordPress, conceptwraps.ca, accent blue), `3D Vector` (WordPress,
   3dvector.store, accent red), `adrianbradley.ca` (React, accent yellow). Keep the mockup's CSS
   placeholder visuals for now; real screenshots can drop in per project.

   > **Copy is provisional (WIP).** Keep every string in `lib/content.ts`; mark undecided copy
   > with `// TODO(copy)` sentinels so it can be finalized later without touching components.

2. **`components/ui/`** — finish primitives: `Brick` (variant by color, sizes `sm`/default, as
   `button` or `a`), `SectionLabel` (the `.cap` uppercase mono label with the ✦), `BrowserFrame`
   (the chrome shell reused by the carousel).
3. **`SiteHeader`** (`components/layout/`) — sticky, translucent blurred bar (🎨 lines ~409–420):
   two-tone COMET/CASTLE wordmark, "Work" link, "Start a project" brick CTA. Responsive collapse.
4. **`Hero`** — 🎨 ~421–440. Cream bg, `SectionLabel` "Boutique web studio ✦", the `<h1>`
   "Websites built brick by brick." (last word red), supporting paragraph, two CTAs, and the
   "grab the words & toss them" hint row. **Static for now** (words not draggable yet).
5. **`Work`** section wrapper — 🎨 ~442–486. Sand background, heading "Swipe the shelf.",
   placeholder for the wavy divider and carousel. Render the two projects as a **responsive
   static grid** of `BrowserFrame` cards as the mobile/SSR fallback.
6. **`Ticker`** — 🎨 the rotated yellow marquee ribbon "DESIGN ✦ BUILD ✦ SHIP ✦ HOST ✦ SECURE ✦ SCALE".
   Use a CSS keyframe for now (dup content x2, `translateX(-50%)`).
7. **`HowWeBuild`** — 🎨 ~497–572. Navy section, "Grab a block, let's play.", the "real web
   engineers — AI-assisted, never vibe-coded." copy. Render the 7 blocks as a **static responsive
   grid** for now (not draggable).
8. **`Contact`** — 🎆 ~577–623. Two-column → stacked grid: left column (heading, copy, "replies
   within 24h" badge, email), right column a real `<form>` (unstyled-input visual using the
   floating pill labels) with Name/Company/Email/Message + the submit brick. **No submit wiring
   yet** (Phase 4). Inputs must be real, labeled, accessible.
9. **`SiteFooter`** — 🎨 ~the bottom strip: wordmark, tagline, "© 2026 Comet Castle".
10. **`app/page.tsx`** composes: `SiteHeader` → `Hero` → `Work` → `Ticker` → `HowWeBuild` → `Contact` → `SiteFooter`.
11. **Responsive pass:** convert every fixed-px/grid from the mockup to fluid + breakpoints
    (`clamp()` type, `grid-template-columns` that collapse, nav collapse, carousel→grid on small
    screens, blocks wrap). Define breakpoints in `lib/constants.ts`.

✅ **Gate:** Full page scrolls top→bottom, looks right on mobile/tablet/desktop, no JS errors,
all copy matches the mockup. No animations yet — that's expected.

---

## Phase 2 — Motion polish (the "easy" interactions)

**Goal:** the atmosphere and the carousel come alive; site feels premium.

**Tasks**

1. **`useReducedMotion`** hook (`lib/hooks/`) — wraps the OS preference; reused everywhere.
2. **`SprinkleField`** — 🎨 `_setupSprinkles`. Floating low-opacity pills in brand colors behind
   Hero/HowWeBuild/Contact. Props: `count`, `colors`. Reduced motion → static/none.
3. **`ScrollReveal`** — wrapper using Motion `whileInView` (`opacity`+`translateY`, optional
   bounce variant matching `bounceIn`). Replaces `data-reveal`.
4. **`WaveComet`** — 🎨 `_setupWaveComet` (see [`interactions.md`](../../features/interactions.md)). SVG seam path from the `y(t)` formula,
   `stroke-dashoffset` draw + color cycling (blue/red/yellow, 2600ms draw / 900ms hold). Render in
   the Work divider. Reduced motion → static drawn seam, single color.
5. **`WorkCarousel`** — 🎨 `_setupCarousels` (see [`interactions.md`](../../features/interactions.md)). Rebuild the desktop carousel with
   Motion: the **splash wall** transition timeline (chrome out → wall sweep → slide swap → wall
   peel → chrome rebuild staggered → caption drops last), **URL pill typing**, traffic-light
   color shuffle, pagination dots, prev/next bricks, **auto-advance 4200ms**, pause-on-hover,
   reset-on-interaction. Keep the Phase-1 static grid as the mobile/no-JS fallback. Keyboard
   operable; `aria-roledescription="carousel"`.
6. **`Marquee`** — finalize `Ticker` with a robust duplicate-and-scroll loop; pause on
   reduced-motion.
7. **`ConfettiBurst`** — 🎨 `_setupBursts`. A global client component listening for clicks on
   interactive elements, firing a small `canvas-confetti` burst (brand colors). Hidden under
   reduced motion; `aria-hidden`.

✅ **Gate:** Carousel cycles smoothly with the splash effect, wave draws, sprinkles float,
clicks pop confetti, scrolls reveal in. All disabled cleanly under reduced motion.

---

## Phase 3 — Bespoke physics interactions

**Goal:** the two signature interactions: tossable hero words + drag/snap blocks.

**Tasks**

1. **`useTossPhysics` hook** — port `_setupHeroToss` (now superseded by [`hero-physics.md`](../../features/hero-physics.md)) as a framework-agnostic rAF
   loop: per-word `{dx,dy,vx,vy,rot,vr,mode}`; modes idle/drag/fly/rest/return; gravity `G=2600`,
   restitution `REST=0.42`, floor/wall bounce with `FLOOR_PAD=8`; throw velocity from recent
   pointer history; scroll-coupling injects velocity when words are loose. **Comment the math.**
2. **`TossHeading`** — client component wiring the hook to the `<h1>` words (from `content.ts`),
   with grab cursors, the "Rebuild the hero" button appearing once words are loose, and the hint
   swapping out. Reduced motion → static heading, no pointer drag.
3. **`BlockStage`** — port `_setupBlocks` (see [`interactions.md`](../../features/interactions.md)) with Motion `drag` constrained to the
   stage: raise z-index + scale + shadow on grab; on release snap to a neighbor edge within 50px
   or to an 8px grid; `snapPulse` feedback. Provide a **keyboard alternative** (arrow-key nudge)
   so it isn't pointer-only. Reduced motion → drag still works but no pulse/shadow flourish, or
   static arrangement.
4. Swap Phase-1 static placeholders for these components on desktop; keep static fallbacks on
   small screens / reduced motion as appropriate.

✅ **Gate:** You can grab and throw hero words (they bounce and settle, rebuild works); you can
drag blocks and they snap together. Both degrade correctly under reduced motion and on mobile.

---

## Phase 4 — Contact form → Mailgun

**Goal:** the form actually sends email, with validation + anti-spam.

**Tasks**

1. **`lib/validation.ts`** — zod schema for the contact payload (`name`, `company?`, `email`
   email-shape, `message` min length) + a honeypot field.
2. **`lib/mailgun.ts`** — `'server-only'` Mailgun client wrapper reading env vars; a
   `sendContactEmail(payload)` function returning a typed result. **Never imported on the client.**
3. **`app/api/contact/route.ts`** — `POST` handler: parse JSON → zod validate (400 on error) →
   honeypot check (silent 200) → verify Cloudflare Turnstile token server-side (400 on fail) →
   rate limit (in-memory) → call Mailgun → return JSON `{ ok }` or structured errors. Handle
   Mailgun failures with a 502 + friendly message.
4. **`Contact` form wiring** — progressive enhancement: plain `<form method="post">` works
   without JS; with JS, `fetch('/api/contact')` and drive the 🎨 `_setupSubmit` animation
   (bouncing dots → green "Sent! ✓" → reset). Show field-level errors from the zod result.
   Wire the honeypot (visually hidden, `autocomplete="off"`, `tabindex=-1`). Render the
   Cloudflare Turnstile widget (site key from `NEXT_PUBLIC_TURNSTILE_SITE_KEY`); submit its token
   with the form.
5. **Local test:** add real Mailgun + Turnstile keys to `.env.local`; verify a submission
   delivers to the inbox and that Turnstile validates.

⚠️ **Mailgun is configured** (domain + DNS verified) — we just integrate the API. For local dev,
drop the keys into `.env.local` when you have them; the route handler otherwise returns a
clearly-marked "not configured" state. Get the Turnstile site/secret pair from Cloudflare.

✅ **Gate:** Submitting the form sends a real email; invalid input shows inline errors; honeypot
silently absorbs bots; reduced-motion still shows a (non-animated) success state.

---

## Phase 5 — Accessibility & SEO hardening

**Goal:** ship the quality bar defined in [`accessibility.md`](../../maintainability/accessibility.md) and a strong SEO surface.

**Tasks**

1. **A11y audit & fixes:** run keyboard-only and screen-reader passes; verify heading order,
   labels, landmarks; confirm every focus state is visible; ensure color contrast AA (check the
   muted greys `#6a6459`/`#8f8a7f`/`#b4aea1` on their backgrounds, bump if needed); mark
   decorative SVG/confetti `aria-hidden`; give carousel a labelled region and live status.
2. **Reduced-motion re-audit:** confirm NO animation runs when the OS prefers reduced motion and
   the page is still fully usable.
3. **Metadata:** `app/layout.tsx` `metadata` + per-section where useful: title, description,
   canonical, **OpenGraph + Twitter** cards, theme-color. Add `public/og.png` (1200×630) and
   favicon set.
4. **`app/sitemap.ts`** (single `/` URL) and **`app/robots.ts`** (allow all, sitemap reference).
5. **JSON-LD** `Organization`/`ProfessionalService` schema in the layout for rich results.

✅ **Gate:** Lighthouse A11ty + SEO ≥ 95; axe shows no critical issues; reduced-motion path clean.

---

## Phase 6 — Performance, docs, deploy

**Goal:** production-ready on Vercel.

**Tasks**

1. **Bundle review:** ensure interactive components are islands, no server-only code leaks to
   client, Motion imported tree-shakeably. Check bundle with `@next/bundle-analyzer`.
2. **Images/fonts:** confirm `next/font` self-hosts and subsets; any new raster art uses
   `next/image`; SVGs are inline or in `/public`.
3. **`README.md`** finalize: setup, env, deploy notes, scripts. Add a short `docs/operations/mailgun.md`
   walking through domain verification + env configuration.
4. **Deploy checklist:** push to GitHub, import to Vercel, set env vars, verify build, submit the
   form in production, confirm email delivery, run production Lighthouse.
5. Final cross-browser + mobile device check.

✅ **Gate:** Live on Vercel, form delivers email, Lighthouse ≥ 95 across the board, no console
errors.

---

## Resolved decisions

- **Production domain:** `cometcastle.ca` (owned). Use as canonical URL + OG.
- **Contact email:** `hello@cometcastle.ca` (live).
- **Portfolio (data-driven registry, easy to extend):** `Concept Wraps` (WordPress, conceptwraps.ca), `3D Vector` (WordPress, 3dvector.store), `adrianbradley.ca` (React). _Harbour & Co and Northlight dropped._ See [`content-management.md`](../../maintainability/content-management.md).
- **Mailgun:** already configured (domain + DNS verified). Integrate the API via env; dev can
  use a stub locally until real keys are added.
- **Build decisions (locked):**
  - **A11y = progressive enhancement** — signature toys are desktop-pointer-only and fully
    disabled (static fallback) on touch + reduced-motion; interaction cues are **hidden** on touch.
  - **Spam = honeypot + Cloudflare Turnstile** (keys via env).
  - **Backup storage = email-only at launch** (Upstash optional, later).
  - **Portfolio = placeholder art now**; real screenshots swapped in later.

## Remaining flags

- 🔑 **Mailgun creds for local dev** still TBD (domain/DNS already done); add real keys to
  `.env.local` when ready. Production keys go in Vercel env vars.
- 🔒 **Turnstile site/secret keys** needed before the form goes live (Cloudflare dashboard).
- 📸 **Project visuals:** mock placeholder art for now; real screenshots swapped in later.
- **Scope reaffirmed (do not build unless asked):** analytics, intro loader, easter egg.

## Suggested commit cadence

One branch + PR per phase (or per major task within a phase). Keep PRs reviewable; never merge
red lint or a broken build.
