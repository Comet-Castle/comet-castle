# Hero physics & playground

> Reference for the hero word-toss interaction and the "physics playground" layered
> on top of it. Shipped (revision 14 + playground). This is the durable spec; the
> earlier investigation notes and the build checklist have been retired now that the
> work is complete. Engine: [`lib/hooks/useTossPhysics.ts`](../../lib/hooks/useTossPhysics.ts).

## What it is

On desktop-pointer devices with motion allowed, the hero `<h1>` words become draggable,
throwable rigid bodies driven by **Matter.js**. The DOM words are the visual layer only —
each physics tick reads the body's position/angle and writes `translate(...) rotate(...)`
to the matching `<span>`. Under `prefers-reduced-motion` or on touch (`pointer: coarse`)
the hook no-ops and the heading is plain static text (the accessible baseline; see
[`AGENTS.md` §6](../../AGENTS.md#6-accessibility-required)). Gate: the `enabled` flag passed into the hook.

## Engine architecture

- **One dynamic body per `[data-toss-word]`** — a chamfered rectangle. Static viewport
  walls, plus one static body mirroring every element marked `[data-toss-collider]`.
- **Page-coordinate space.** The whole sim runs in document coords (viewport client rect
  - scroll offset). Word "homes", the walls (repositioned each tick), and colliders all
    live there, so words follow the page as it scrolls: grabbing a word while scrolled keeps
    it under the cursor, and a toss settles at the bottom of the _current_ view.
- **Visual-ink fit.** A canvas pixel-scan showed the glyph ink sits in the band ≈[0.05,
  0.80] of the element box (Baloo 2's line box adds slack above the caps and a gap below
  the baseline). The body is sized/centered to that band so a resting word sits on its
  letters, not ~40px low or half-clipped at the floor.
- **Settled-box measurement.** Home positions are read with the `cc-drop-in` entrance
  animation suppressed (it starts at `translateY(-46px)`); reading mid-animation baked
  that offset into the home and left words permanently low.
- **Grab pins from the grab point.** Grabbing anchors the exact grabbed point to the
  cursor with a stiff Matter `Constraint`, leaving the body dynamic so the rest of the
  word swings under gravity around that pin (grab an edge → it pivots there). Current
  rotation is kept on grab (no snap upright). Release drops the pin and blends swing
  momentum with the throw.
- **Anti-tunnelling.** Fixed sub-timestep integration with a hard per-step speed cap, so
  a hard throw can't cross a wall in one step and fly off-page.
- **Rebuild.** Returning words go static and are kinematically lerped home (a dynamic
  spring stalled mid-air fighting gravity); angle unwraps to the shortest path.
- **Infinite-scroll guard.** A `docHeight0` baseline (captured idle, grow-only) clamps the
  bottom wall, plus a per-tick hard-floor safety net clamps any loose/resting word below
  the floor line (velocity zeroed) — infinite page growth is structurally impossible.
- **Word stacking.** Hero words are `position: relative` with a base `z-index` so a loose
  word paints above sibling copy (e.g. the hero lede) instead of sliding behind it.

## Colliders — how to add one

Put `data-toss-collider` on **any element** and words will collide with it. The hook
discovers late-mounted colliders via a periodic re-scan (needed because the carousel is
`ssr:false`) and prunes ones whose element has left the DOM (avoids a detached "ghost"
body words rest on). Current markers:

- Work `BrowserFrame` — `components/ui/BrowserFrame.tsx`
- "How we build" drag/snap stage outline — `components/interactions/BlockStage.tsx`
- Contact white form card + dark "Prefer email?" box — `components/sections/Contact.tsx`

## Playground controls

The control panel (`components/interactions/PhysicsControls.tsx`) is a right-edge, vertically
centered stack of brand circles that pops in (elastic, right→left) when physics activates and
retracts on rebuild. Each control's inline SVG icon lives in that file. Wiring is in
`components/sections/Hero.tsx`; tuning constants live in `lib/constants.ts` (`GAME`,
`PLAYGROUND`), animations in `app/globals.css` (all in the reduced-motion opt-out list).

| Control  | Type   | Behavior                                                                                                                                                                                                                                                                    |
| -------- | ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 💣 Bomb  | action | Drops a **real Matter body** (`BombDrop.tsx` mirrors it): falls + tumbles under gravity, is grabbable/throwable like a word (fuse pauses while held), rests, then after `BOMB_FUSE_MS` detonates — blasting words radially away (words stay whole) with a flash + confetti. |
| 🎛️ Dials | toggle | Shows/hides the gravity + bounce sliders (`PhysicsSliders.tsx`), hidden by default. Offset left so the expanded tray doesn't overlap the game button.                                                                                                                       |
| 🎮 Game  | toggle | Non-persistent score game (below).                                                                                                                                                                                                                                          |

**Toggle affordance:** an enabled toggle slides left (`translateX(-44px)`, elastic) and pops
in a brand-green brick check badge — radio-style "on" marker.

### Gravity + bounce sliders (`PhysicsSliders.tsx`)

Two **independent** vertical dials (they only share layout). Gravity (blue) maps to
`engine.gravity.y` live, range −3 → 4 (negative floats words to the ceiling), default
`PLAYGROUND.gravity.default` = 1.6. Bounce (red) drives every word body's `restitution`
live, range 0 → 0.95, default 0.42. Hook handles: `setGravity`, `setBouncy`.

### Game mode (`ScoreCounter.tsx`)

- **Toggle** resets score to 0; counter (top-center brick pill, `★ n`) drops in on enable,
  retracts on disable. Re-enabling always starts at 0.
- **Scoring:** a word→collider contact scores **+1 once per bonk**, then must separate before
  it can score that same collider again (a per-pair "touching" set of Matter pair ids, cleared
  on `collisionEnd`). Near-zero-speed contacts are filtered by `GAME.hitSpeed`. Walls never
  score (untagged bodies).
- **Feedback:** the struck collider plays an elastic grow-pop (`GAME.hitPopScale`, WAAPI
  `composite: "add"` so it stacks over existing transforms, debounced by
  `GAME.hitPopCooldownMs`); each point spawns a floating light-gray "+1" that drifts up and
  self-removes on `animationend`.

## Hook API

`useTossPhysics(h1Ref, enabled, gameMode)` returns:
`{ loose, rebuild, score, scoreHits, setGravity, setBouncy, dropBomb, bomb, dropAll }`
(`dropAll` releases every idle word with a tiny nudge — still exported, no longer wired to a
button). `BombState = { x, y, angle, phase: "falling" | "boom" }`. Collision categories:
`CAT_STATIC=0x0001`, `CAT_WORD=0x0002`, `CAT_BOMB=0x0004`.

## Watch out for (gotchas that bit us)

- **Self-canceling exit timers.** An effect that depends on its own `exiting` state cancels
  its unmount timer via cleanup, leaving the counter/panel mounted after disable. `ScoreCounter`
  and `PhysicsControls` react to the `active` flip only + clear the timer on unmount.
- **Ghost colliders.** The `ssr:false` carousel swaps its `BrowserFrame` on hydration; the old
  detached body used to linger frozen, so words rested on an invisible ghost. Fixed by pruning
  colliders whose element is no longer `isConnected`.

## Backlog (optional, not requested)

Magnet/repel, wind toggle, confetti-on-collision, sticky mode, spawn extra blocks, sound,
re-add slow-mo (was built as a freeze/`timeScale` toggle, then removed per request).
