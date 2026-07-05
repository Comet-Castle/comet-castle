# Issue 14 — Word physics interactions

Status: **shipped** (branch `feat/word-physics-matter`)  
Previous experiment: `feature/preview-toss-collider` — deleted as a dead end.

## Outcome (revision 14)

Implemented the Matter.js recommendation below. `lib/hooks/useTossPhysics.ts` was
rewritten to drive a `matter-js` engine: one chamfered-rectangle dynamic body per
`[data-toss-word]`, static viewport walls, and static bodies mirroring any element
marked `data-toss-collider` (refreshed from `getBoundingClientRect()` each tick so
scroll stays aligned). The DOM words are the visual layer only — each tick reads the
body position/angle and writes `translate(...) rotate(...)`. The public API
(`{ loose, rebuild }`) is unchanged, so `Hero.tsx` was untouched.

- **Collider markers:** `data-toss-collider` currently marks the Work `BrowserFrame`
  (`components/ui/BrowserFrame.tsx`), the "How we build" drag-and-snap stage outline
  (`BlockStage.tsx`), and — in Contact — the white form card and the dark "Prefer email?"
  box (`Contact.tsx`). **To add more colliders, put `data-toss-collider` on any element** —
  the hook discovers late-mounted ones via a periodic re-scan (needed because the carousel
  is `ssr:false`) and prunes ones whose element leaves the DOM.
- **Word stacking:** the hero words are `position: relative` with a base `z-index` so a
  tossed/loose word paints ABOVE sibling copy (e.g. the hero lede) instead of sliding behind
  it in DOM order; loose words go higher still, and idle words return to the base.
- **Page-coordinate space:** the whole simulation runs in document coords (viewport +
  scroll offset). Word "homes", viewport walls (repositioned every tick), and colliders
  all live there, so words follow the page as it scrolls — grabbing a word while scrolled
  keeps it under the cursor, and a tossed word settles at the bottom of the *current view*.
- **Visual-ink fit:** a canvas pixel-scan of the rendered glyphs showed the ink sits in
  the band ~[0.05, 0.80] of the element box (Baloo 2's line box adds slack above the caps
  and a big empty gap below the baseline). The body is sized/centered to that band so a
  resting word sits on its letters, not ~40px too low / half-clipped at the floor.
- **Settled-box measurement:** home positions are read with the `cc-drop-in` entrance
  animation suppressed (it starts at `translateY(-46px)`); reading mid-animation baked
  that offset into the home and left words permanently low.
- **Grab pins & swings from the grab point:** grabbing anchors the exact grabbed point on the
  body to the cursor with a stiff Matter `Constraint`, leaving the body dynamic so the rest of
  the word hangs/swings under gravity around that pin (grab an edge → it pivots there). The
  word keeps its current rotation on grab (no snap upright), and the pin holds the grab point
  even as it rotates. Release drops the pin and blends the swing momentum with the throw.
- **Collider fit is drift-proof + ghost-pruned:** the collider body is only *repositioned*
  per tick (exact), *resized* only on a real dimension change, and skips degenerate 0×0 rects.
  Critically, colliders whose element has left the DOM are removed each scan — the carousel is
  `ssr:false`, so its BrowserFrame is swapped on hydration, and the old (detached) frame's body
  used to linger frozen at a stale position, leaving words resting on an invisible ghost ~half
  a word above the real frame. Pruning it fixes the "sits too high on the preview" gap.
- **Anti-tunnelling:** the engine runs at a fixed sub-timestep with a hard per-step speed cap,
  so a hard throw can't cross a viewport wall in one step and fly off the page — fast words
  bounce off the edges as intended.
- **Rebuild:** returning words are made static and kinematically lerped home (a dynamic
  spring stalled mid-air fighting gravity); angle unwraps to the shortest path.
- **Verified** end-to-end via headless Chromium: edge bounce, frame collision without
  jitter, rotation/DOM alignment, exact return-home, scrolled grab/toss, and floor-rest
  ink alignment. Reduced-motion/touch paths are untouched (hook no-ops when `enabled` is false).

The original investigation notes are kept below for context.

## Goal

Make the hero words behave like playful physical objects that can interact with page elements,
especially the Work section browser preview / white browser frame. A visitor should be able to
throw or drag a word so it can bounce on, rest on, slide off, or be knocked away from the preview
block in a way that feels intentional and toy-like.

The accessible baseline stays unchanged: words remain real text in the DOM, and the interaction
continues to be desktop-pointer-only with reduced-motion disabled.

## What we tried

A prototype extended `lib/hooks/useTossPhysics.ts` to discover DOM elements marked with
`data-toss-collider` and treat the Work browser frame as a collision block.

The experiment included:

- using the whole white `BrowserFrame` as a collider, not just the inner preview;
- adjusting for text line-box whitespace so words appeared closer to surfaces;
- debugging overlays for word hit shapes and block hit shapes;
- trying rectangle-like, oval/capsule-like, and contact-line approximations;
- experimenting with rotation damping, edge tipping, and center-of-mass checks.

## What we learned

### DOM rectangles are not stable physics bodies

`getBoundingClientRect()` returns an axis-aligned box around the transformed word. As CSS rotation
changes, that rectangle changes size and position. Feeding that back into collision math causes
jitter, popping, false support, and repeated bounce loops.

### Text has invisible visual whitespace

The word element's measured box includes line-box whitespace below the visible glyphs. If collision
uses the raw bottom of the element, words look like they are hovering above the floor or panel.
A visual-bottom/contact offset is needed no matter which physics approach we use.

### Rotation needs true contact points

Trying to fake tipping with CSS `transform-origin`, center-of-mass checks, or a separate yellow
contact line got complicated quickly. The interaction needs real rigid-body contact/torque if we
want words to rotate off edges convincingly.

### CSS transforms are fine as output, not as the source of truth

The visible word can still be rendered as a DOM element with `translate(...) rotate(...)`, but the
physics body should own position, angle, velocity, collision shape, and contacts. The DOM should
mirror physics, not drive it.

## Recommendation

Investigate replacing the custom hero toss simulation with a small 2D physics engine, likely
**Matter.js**.

Why Matter.js fits:

- mature 2D rigid-body simulation;
- static and dynamic bodies;
- restitution, friction, density, angular velocity;
- contact points and torque;
- mouse/pointer constraints are supported;
- can run without canvas by syncing bodies to DOM transforms.

## Proposed architecture

1. Keep the semantic hero text in `Hero.tsx` / `useTossPhysics`.
2. On desktop pointer + motion allowed, create one Matter body per `[data-toss-word]`.
3. Use DOM words only as the visual layer.
4. Every physics tick:
   - step the Matter engine;
   - read each body position/angle;
   - write CSS transform to the matching word span.
5. Create static bodies for:
   - viewport floor;
   - viewport left/right/top walls;
   - Work `BrowserFrame` collider;
   - any future elements marked as word colliders.
6. Update static body positions from `getBoundingClientRect()` on scroll/resize and each tick while
   relevant elements are in view.
7. On pointer drag, use a Matter mouse constraint or custom pointer constraint to pull the body.
8. On “Rebuild the hero,” spring/animate bodies back to their original DOM positions, then sleep or
   reset them.

## Collision-shape candidates

Start with **rounded rectangles / chamfered rectangles** for words, not raw text rectangles.

Recommended first pass:

- Body shape: rectangle sized from unrotated word dimensions, with chamfered corners if possible.
- Visual bottom offset: slightly raise the collision body or use a smaller body height so visible
  letters feel like they touch the floor.
- Rotation: allow natural rotation, but tune angular damping so words do not spin forever.

Alternative:

- Capsule/oval body. This reduces snagging but will not tip from edges as believably.

## Gotchas to plan for

- **Scroll coordinate system:** page elements move as the user scrolls; Matter bodies live in a
  simulation coordinate space. We need a clear viewport-based coordinate strategy.
- **Hydration:** the carousel is dynamically loaded, so colliders may appear after the physics hook
  starts. Collider discovery/update must handle late-mounted elements.
- **Performance:** Matter.js should be client-only and only loaded on fine-pointer + motion-enabled
  devices if possible.
- **Bundle size:** measure impact before committing to the library.
- **Reduced motion / touch:** preserve current static fallback behavior.
- **Click targets:** tossed words may overlap links in the Work section; dragged words should win
  pointer events, but the preview link should remain usable when not covered.

## Investigation acceptance criteria

A future spike is successful if it demonstrates:

- words bounce off viewport edges at least as well as the current custom hook;
- words collide with the Work browser frame without jitter or snap-popping;
- words can land partially on an edge and naturally tip/slide/fall off;
- visible words and physics bodies stay aligned during rotation;
- scroll does not cause large desync between DOM colliders and physics bodies;
- reduced-motion/touch paths remain disabled/static;
- bundle/performance impact is understood.

## Suggested next steps

1. Create a fresh spike branch, e.g. `spike/matter-word-physics`.
2. Install Matter.js only in that spike.
3. Build a tiny isolated proof in `useTossPhysics` or a separate experimental hook.
4. Start with viewport floor/walls only.
5. Add the Work browser frame as one static body.
6. Compare feel, bundle cost, and complexity against the current custom hook.
7. If promising, convert the spike into a real implementation plan before merging.
