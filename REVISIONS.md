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
- [ ] Screenshots are **too short** — show too little of each site. Options:
      zoom/crop to show more, or make them **full-height scrollable** images
      inside the browser frame.
- [ ] Splash transition currently has a **straight edge**; should be **wavy**.
      The transition overall is rough and needs animation work.

## 4. Ticker (yellow banner: DESIGN ✦ BUILD ✦ SHIP ✦ HOST ✦ SECURE ✦ SCALE)
- [ ] Text + stars must be **evenly spaced** and **fill the full section width**
      so it reads as a seamless infinite scroll.
- [ ] Currently **snaps back** partway — needs a smooth continuous loop.

## 5. "Grab a block, let's play" (HowWeBuild)
- [ ] Add more whitespace **above and below**; make the section a bit bigger.

## 6. Contact
- [ ] Add more whitespace **above and below**.
- [ ] Revise the **left-side email layout** — it currently feels tacked on.
