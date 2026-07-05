# Physics Playground — feature checklist

Fun controls layered on top of the hero word-toss (revision 14 / Matter.js). The
control panel already exists as **UI only** (`components/interactions/PhysicsControls.tsx`):
a right-edge, vertically-centered stack of 3 brand circles that pops in (elastic,
right→left) when physics mode activates and retracts on rebuild. This doc tracks
turning those into real controls plus new toys.

See [`WORD_PHYSICS_INTERACTIONS.md`](./WORD_PHYSICS_INTERACTIONS.md) for the physics
architecture. The engine lives in `lib/hooks/useTossPhysics.ts`.

---

## 0. Groundwork — widen the hook API ⭐ (do first)

Everything below needs to reach into the running Matter engine, but the hook only
returns `{ loose, rebuild }`. Widen it once so controls drive the sim without
leaking Matter internals into components.

- [ ] Add options in (e.g. `gameMode`, later `gravity`, etc.) and richer return
      value / imperative handle out (e.g. `score`, `setGravity`, `explode`, `onScore`).
- [ ] Tag bodies so collisions are identifiable: mark each **word body** and
      **collider body** (via `body.label` or a body→kind map). Walls stay untagged
      so they never score.
- [ ] Keep all new work behind the existing `enabled` gate (desktop-pointer +
      motion only) and the reduced-motion path.

---

## 1. Game mode 🎮 (DECIDED — build first, end-to-end)

A silly, non-persistent score game. Toggle it from the panel.

**Behaviour (locked) — IMPLEMENTED (core verified in browser):**

- [x] **Toggle** = the 🎮 panel circle. On → score resets to `0`, counter + HUD appear.
      Off → hide counter, discard score. Re-enabling always starts at 0.
- [x] **Scoring rule:** a word→collider contact scores **+1 once per bonk**, then
      must **separate before it can score that same collider again** (a per-pair
      "touching" set of Matter pair ids, cleared on `collisionEnd`). Near-zero-speed
      contacts filtered by `GAME.hitSpeed`. Walls never score (untagged bodies).
- [x] **Targets:** every `[data-toss-collider]` element (Work frame, block stage,
      contact form card, "Prefer email?" box) scores + grows.
- [x] **Collider grow-pop:** struck element plays the elastic scale bump
      (`GAME.hitPopScale`, ease `cubic-bezier(.2,1.6,.4,1)`), WAAPI `composite: "add"`
      so it stacks over existing transforms, debounced via `GAME.hitPopCooldownMs`.
- [x] **Score counter:** fixed **top-center** brick pill (`★ n`), drops in on enable,
      retracts on disable. (`ScoreCounter.tsx`.)
- [x] **Floating "+1":** each point spawns its own `+1` below the counter that fades in
      + drifts up, self-removing on `animationend` (independent → rising column).

**Remaining for game mode:** the visual tweaks below (bigger box, bigger light-gray
"+1"s) + the panel toggle affordance. Also double-check the disable path hides the
counter cleanly and consider whether the per-run score (saw 32 across 4 colliders +
5 words) wants a lower `hitSpeed` / different feel — tune to taste.

**Plumbing notes:**

- [ ] Hook counts hits in a `scoreRef` (no per-hit re-render); a change-only sync
      pushes to `setScore` (like the existing `syncLooseUI`).
- [ ] Hook surfaces **per-point events** (callback or monotonically-increasing hit
      id) so N points in one frame spawn N `+1`s, not one.
- [ ] New keyframe `cc-plus-one` in `app/globals.css` (translateY 0→~−28px, opacity
      0→1→0, ~900ms); add to the reduced-motion opt-out list.
- [ ] Tuning constants (hit speed threshold, grow-pop scale/duration) in
      `lib/constants.ts`, not inline.

**Files:** `useTossPhysics.ts`, new `components/interactions/ScoreCounter.tsx`
(counter + `+1` stack), `PhysicsControls.tsx` (one circle → real toggle),
`Hero.tsx` (holds `gameMode` state, renders counter), `globals.css`, `constants.ts`.

**Verify in browser:** resting words don't spam points; grow-pop composites over the
email card's rotation without glitching; counter + `+1`s update and reset on toggle;
reduced-motion path stays static.

**Requested visual tweaks (post-first-build) — DONE** (`ScoreCounter.tsx`):

- [x] **Score counter box much bigger** — pill now `px-8 py-4 text-4xl` with a `text-5xl`
      star (was `px-5 py-2 text-lg`).
- [x] **Floating "+1"s much bigger** — bumped to `text-4xl` (was `text-base`).
- [x] **"+1"s recolored to light gray** — `#b8b2a4` (was `text-green`); reads on cream.

**Control panel — "enabled" toggle affordance — DONE** (`PhysicsControls.tsx`):

- [x] When enabled, the circle **slides left** (`translateX(-44px)`, elastic transition)
      and a **brand-green (`--color-green`) brick check badge** pops in (`cc-pop-in`) to
      its right — radio-style "on" marker; toggling back slides it home + removes the
      check. Replaced the old sink + white-outline pressed style.

**Also fixed:** a self-canceling exit-timer bug (the effect depended on its own
`exiting` state, so its cleanup cancelled the unmount timer) left the counter/panel
mounted after disable. Both `ScoreCounter` and `PhysicsControls` now react to the
`active` flip only + clear the timer on unmount. Verified: disable → 0 counter
elements in the DOM.

---

## 2. Vertical gravity slider (DECIDED — next)

**IMPLEMENTED** (`PhysicsSliders.tsx`, `useTossPhysics.ts` exposes `setGravity`):

- [x] Vertical slider maps to `engine.gravity.y` live (hook `setGravity` handle).
- [x] **Negative** gravity supported (range `-3 → 4`) — verified words rise to the
      ceiling at −3. (No hard 0 detent yet; 0 is reachable on the track — add a snap
      later if wanted.)
- [x] Live update; default = `PLAYGROUND.gravity.default` (1.6, matches the engine).

## 3. Bounciness slider (DECIDED — pairs with gravity)

A **separate, independent** vertical slider **alongside** the gravity slider — two
distinct dials, each with its own track/thumb/value. They only share layout; moving
one has no effect on the other.

**IMPLEMENTED** (`PhysicsSliders.tsx`, `useTossPhysics.ts` exposes `setBouncy`):

- [x] Slider drives every word body's `restitution` live (hook `setBouncy` applies to
      existing bodies + new ones use `bouncyRef` at creation).
- [x] Range `0 → 0.95`, default `0.42` (`PLAYGROUND.bounce`). Walls/colliders left at
      the default constant for now (words-only, per the "fine to start" note).
- [x] Live update; sits next to the gravity slider (white brick tray on the right edge,
      GRAV=blue / BNCE=red), appears/retracts with the panel.

**Follow-ups (optional):** gravity 0-detent snap; number/tick readout on the sliders;
decide whether bounciness should also affect wall/collider restitution.

## 4. Explode / bomb button 💣 — DONE + verified (bomb is a physics body)

A panel button drops an SVG bomb that is a **real Matter body**: it falls under
gravity to the bottom of the screen, rests, waits a fuse, then detonates — blowing
the words radially away from where it landed (words stay whole). Implemented in the
hook (`dropBomb()` + `bomb` render state) and mirrored by
`components/interactions/BombDrop.tsx`.

- [x] **Physics bomb:** `Bodies.circle` spawned top-center; falls + tumbles under
      real gravity. **A full peer of the words** — collides with walls, colliders,
      AND the words (mask `CAT_STATIC | CAT_WORD | CAT_BOMB`). Verified.
- [x] **Grab & throw** (per request): the bomb is grabbable/throwable like a word.
      It has no DOM element, so the hook hit-tests document-level pointer events
      against the bomb's screen circle and pins it with a `Constraint` (release =
      throw from recent motion). **Fuse pauses while held.** Verified: bomb follows
      the cursor and survives holding 2s past the fuse.
- [x] **Detonation:** when at rest (< `BOMB_REST_SPEED`) and NOT held for
      `BOMB_FUSE_MS`, it blasts every word radially (falloff to `BLAST_RADIUS`),
      then clears after `BOMB_FLASH_MS`. Verified: words displaced.
- [x] **DOM mirror:** `BombDrop` draws the SVG bomb at the body's live position
      while "falling" (grab cursor, `pointer-events-auto`), swaps to a radial flash
      (`cc-blast`) + confetti on "boom".
- [x] **Freeze feature removed** (per request) — `setTimeScale` + ❄️ gone.
- [x] **Control icons** are now **inline SVGs** (brand ink): bomb, dials, gamepad.
- [x] **Drop-all removed** (per request) — the blue button is gone; replaced by a
      **dials toggle** that shows/hides the gravity+bounce sliders (hidden by default;
      slider labels are now full words "Gravity"/"Bounce"; the expanded panel is
      offset left so it no longer overlaps the game-mode button).

---

## Backlog — nice ideas

- [~] **Freeze / slow-mo** — built then **REMOVED per request.** (Was a
      `setTimeScale` handle + ❄️ toggle. Re-add later if wanted: `engine.timing.timeScale`.)
- [x] **Drop-all** — DONE. `dropAll()` handle releases every idle word loose with a
      tiny random nudge; drop-blocks SVG panel button. Verified: all 5 words move.
- [ ] **Magnet / repel mode** — cursor attracts or pushes nearby words (per-tick
      force toward/away from the pointer). (Hook could add `setPointerForce(mode)`.)
- [ ] **Wind toggle** — horizontal (optionally gusting/oscillating) force.
- [ ] **Confetti-on-collision** — hard hits burst confetti at the contact point
      (composes with game mode's collision events).
- [ ] **Sticky mode** — words that touch a collider stick (temporary constraint)
      instead of bouncing — "decorate" the frame with words.
- [ ] **Spawn extra blocks** — drop generic physics blocks (non-words) to knock
      around; cleared on rebuild.
- [ ] **Sound** — tiny thunk on collision, gravity whoosh (needs asset + mute).
- [ ] **Slow-mo (partial) toggle** — currently freeze is 0/1; add a bullet-time
      option (e.g. 0.3×) as a separate control or a 3-state cycle.

---

## Bugs to fix

- [x] **Infinite page-growth at the bottom edge.** — FIXED in `useTossPhysics.ts`,
      then hardened. First pass: a `docHeight0` baseline (captured idle, grow-only) +
      clamping the bottom wall to `min(viewport floor, docHeight0 − pad)`. But a word
      could still get BELOW the floor under some conditions (e.g. dragged past it) and
      free-fall forever, growing the page. **Hardened with a per-tick hard-floor
      safety net:** every loose/resting word (not dragged/returning) is clamped so its
      center can't exceed `floorLine − halfHeight`, with downward velocity zeroed —
      making infinite fall structurally impossible however a body got there. Verified:
      aggressive fast flings + max gravity → scrollHeight held flat (0 growth).

---

## Suggested build order

0. ~~Fix the infinite-scroll bug~~ — **DONE.**
1. ~~Groundwork (§0)~~ — **DONE** (hook exposes `score`/`scoreHits`/`setGravity`/
   `setBouncy`; word + collider bodies labelled).
2. ~~Game mode (§1)~~ — **DONE + verified** (counter, `+1` stack, grow-pop, toggle,
   green-check affordance, disable path).
3. ~~Gravity slider (§2) + Bounciness slider (§3)~~ — **DONE + verified** (`PhysicsSliders`).
4. ~~Bomb / explode (§4)~~ — **DONE + verified.** Bomb is a physics body that falls to
   the floor, rests, then blasts (per revision). Inline SVG icons; freeze removed.
5. ~~Backlog: drop-all~~ — **DONE + verified.** (Freeze/slow-mo was built then removed.)
6. Remaining backlog (magnet, wind, confetti-on-collision, sticky, spawn blocks,
   sound, re-add slow-mo) — pull as desired.

**Panel is now wired:** bomb (falls + blasts) · drop-all · game mode, plus the
GRAV/BNCE sliders — all with inline SVG icons. Functional end-to-end.
