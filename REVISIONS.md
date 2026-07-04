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
- [ ] Review animations throughout the site and tune timing, easing, reduced
      motion behavior, and playful details.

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
