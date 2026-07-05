# Revisions

An iterative polish pass, worked through one item at a time. Check off as we go.

## 1. Buttons (Brick) — press / hover behavior
- [x] Done — ported the reference mockup's `.brick` CSS verbatim into
      `app/globals.css` (hover sinks 2px + shadow 8→6; active drops the full
      shadow height + shadow → 0, with a snappier 0.07s press). Verify the feel.

## 2. WaveComet (colourful wave section separator)
- [x] White gap above the wave → fixed: the wave now lives at the **bottom of the
      Hero** and paints a **sand wedge below** the seam, so the hero's cream +
      sprinkles show through above it.
- [x] AA artifacts → fixed: each colour is clipped to its own side of the wipe
      edge (current = left, committed = right), so only one colour per pixel —
      no double-stroke fringe.
- [x] Stalled ~55% → fixed: it now does a clean **0→100% colour wipe** per brand
      colour, looping blue→red→yellow. Speed halved (~5.2s per wipe).

## 3. Work carousel previews
- [x] Done — screenshots now use full-page captures with a page-length-based
      pan inside the browser frame; each new demo starts at the top.
- [x] Done — splash transition now uses a wavy SVG wipe with shaped leading and
      trailing edges, plus linked URL/badge/preview interactions.

## 4. Ticker (yellow banner: DESIGN ✦ BUILD ✦ SHIP ✦ HOST ✦ SECURE ✦ SCALE)
- [x] Done — text + stars are distributed across two identical full-width groups,
      so each loop fills the section evenly.
- [x] Done — marquee now translates by exactly one group width for a smooth,
      continuous loop without the partial snap-back.

## 5. "Grab a block, let's play" (HowWeBuild)
- [x] Done — added more vertical whitespace, increased the section scale, and
      gave the block stage/static grid more breathing room.

## 6. Contact
- [x] Done — added more whitespace above/below and scaled the section up.
- [x] Done — moved the email into an integrated card with the reply badge.

## 7. Global click confetti
- [x] Done — brick-style buttons/CTAs trigger the small decorative confetti burst
      from the mockup on pointer action; disabled under reduced motion.

## 8. Header
- [x] Done — header is no longer sticky.
- [x] Done — increased logo/nav/header spacing so the header feels bigger.

## 9. Logos / favicon
- [x] Done — updated header/footer logos and wired the revised favicon assets.

## 10. Contact form completion
- [x] Done — sends both branded emails on contact submit: an admin notification
      and a customer “we received your message” acknowledgement.
- [x] Done — form validation/error handling, anti-spam hooks, and email-send
      flow are complete.

## 11. Mobile polish
- [x] Done — fixed the yellow ticker/banner spacing/readability on mobile.
- [x] Done — on mobile, Contact now shows the form first, followed by the
      preferred-email block/copy.
- [x] Done — on mobile, the header centers the logo and hides the duplicate nav
      buttons that already appear in the hero.

## 12. Copy pass
- [x] Done — revised hero, work, and how-we-build copy for a cleaner, more
      professional tone while keeping the playful brand feel.

## 13. Animation polish
- [x] Done — added shared `ANIM` timing constants and a `ScrollRevealGroup`
      stagger mode (used by the header, footer, contact-form fields, and the
      Work section's eyebrow/heading/lede).
- [x] Done — hero plays a single tight choreographed entrance on load: eyebrow
      → words "drop in" (staggered fall + settle bounce) → lede fades up →
      both CTAs pop → toss hint appears, tuned so it reads as one continuous
      build instead of separate isolated beats.
- [x] Done — contact-form field *labels* pop in (staggered) once the form
      card itself has revealed; the inputs render immediately, unanimated.
- [x] Done — header logo/nav and footer content stagger in (on load / on
      scroll respectively); the ticker fades in on first scroll into view.
- [x] Done — Work carousel "builds itself" once on first scroll-in: traffic
      lights pop, then the URL bar drops in, then the caption, then the
      screenshot badge; later slide changes keep their own shorter timing.
      The active pagination dot replays its pop-in on every slide change.
- [x] Done — added a reusable `Sparkle` (✦) component: an occasional
      random-interval 1080° spin + scale-up, used in the hero/how-we-build
      hints and `SectionLabel`.
- [x] Done — the browser-frame URL pill now lifts on hover, matching the
      lift used elsewhere (carousel caption pill, BuildBlock, ScreenshotBadge).
- [x] Fixed — `ScrollReveal`'s entrances now use CSS *animations* instead of
      *transitions*, so content already on-screen at page load (e.g. the Work
      section, directly below the hero) actually plays its entrance instead
      of silently skipping it (transitions need a painted "before" frame;
      animations always play from frame 0 regardless of timing).
- [x] Reduced motion unaffected — all new entrances/hovers reuse the existing
      `useReducedMotion` guards (instant, no transform).

## 17. SEO pass — meta + Open Graph images
- [x] Done — audited `layout.tsx` metadata (title template, description,
      canonical, JSON-LD, icons/manifest) and confirmed sitemap/robots are
      wired correctly; all static assets (favicons, manifest, sitemap.xml,
      robots.txt) resolve.
- [x] Done — the 404 page now has its own title/description and
      `noindex, nofollow` robots directive instead of inheriting the
      homepage's.
- [x] Done — rebuilt the Open Graph / Twitter card image (`opengraph-image.tsx`,
      shared by `twitter-image.tsx`) to actually match the brand instead of the
      generic sans-serif placeholder: the real logo SVG (inlined as a data URI —
      Satori can't resolve site-relative image paths) centered over the same
      seeded sprinkle-field pattern used on the Hero, rendered as a static frame.

## 14. Hero physics collisions
- [ ] Investigate having the tossed hero words interact/collide with selected
      on-screen elements instead of only the viewport edges.

## 15. Work preview screenshot badge
- [x] Done — added a bottom-right static-screenshot badge to the work preview
      window that links visitors to the live website for the full experience.
- [x] Done — refined the badge with a larger inline arrow icon sized to both
      text lines, centered copy, and punchier "Just a snapshot / visit the
      real thing" wording.

## 16. Work preview controls
- [x] Done — prev/next arrows now use the shared `.brick.sm` press behaviour
      (with confetti on click); pagination dots get a scaled-down `.dot-brick`
      press so the shadow doesn't overwhelm their small size.

## 18. Investigate Turnstile warning
- [x] Investigated — this is Cloudflare's own client-side console warning from
      the Turnstile widget script, not something our code emits or can catch.
      It fires because "clearance redemption" requires the page to be served
      from an actual Cloudflare zone (orange-clouded DNS/proxy); `cometcastle.ca`
      currently serves directly from nginx (confirmed via response headers),
      so the warning is expected — it happens with our real (non-test)
      Turnstile keys both locally and would in production too, regardless of
      keys. It does not affect widget rendering or the server-side
      `siteverify` check (a separate request in `app/api/contact/route.ts`),
      so the contact form's spam protection is unaffected. No code fix
      applies; the only way to silence it is routing the whole domain through
      Cloudflare's proxy, which is out of scope here.

## 19. Nav anchor re-click doesn't scroll
- [x] Done — added a global `HashNavFix` behaviour component (same
      renders-nothing pattern as `ConfettiBurst`) that listens for clicks on
      same-page hash links and manually `scrollIntoView`s the target when the
      hash isn't changing. Next's `<Link>` calls `preventDefault()` on its own
      anchor-level `onClick` before this document-level bubble listener sees
      the event, so the fix does not bail on `e.defaultPrevented`.

## 20. OG image not rendering — serve a flat PNG
- [ ] The Open Graph / Twitter card image is **not rendering** (the dynamic
      `app/opengraph-image.tsx` / `twitter-image.tsx` Satori route — added in #17 —
      isn't producing a usable image in practice). Plan: **pre-render the card to a
      flat PNG once and serve that static file instead** of generating it at runtime.
      Steps: generate the PNG (e.g. capture the intended design, or run the Satori
      output a single time and save it), drop it in `public/` (e.g.
      `public/og.png`, 1200×630), and point the metadata at it —
      `openGraph.images` / `twitter.images` in `app/layout.tsx` — then remove or
      neutralize the dynamic `opengraph-image.tsx` / `twitter-image.tsx` routes so
      they don't override the static file. Verify with a card debugger / by
      fetching the served image URL.
