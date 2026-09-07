/**
 * Project-wide constants.
 *
 * Brand palette mirrors the Tailwind @theme tokens in `app/globals.css` (kept
 * here for non-CSS usages such as canvas-confetti colours). Animation timings
 * are ported from `reference/extracted.html` (see AGENTS §7). Keep magic
 * numbers here instead of inlining them in components.
 */

/** Brand palette (for JS use; CSS uses the @theme tokens). */
export const COLORS = {
  cream: "#FCFBF7",
  sand: "#F4EDDE",
  navy: "#142A52",
  blue: "#0E7FD4",
  red: "#D80D46",
  yellow: "#FDB913",
  green: "#1F8A5B",
} as const;

/** Confetti burst palette (brand triad + ink). */
export const CONFETTI_COLORS = [
  COLORS.blue,
  COLORS.red,
  COLORS.yellow,
  COLORS.navy,
] as const;

/** Animation timings ported from the mockup (see AGENTS §7). */
export const TIMING = {
  /** Fallback carousel auto-advance interval (ms). Real screenshots calculate from page height. */
  carouselAuto: 18000,
  /** Work-demo pan speed (screen px/s) + minimum dwell for short pages. */
  workDemoScrollPxPerSecond: 120,
  workDemoMinDuration: 12000,
  /** Wave-comet draw + hold cycle (ms). */
  waveDraw: 2600,
  waveHold: 900,
  /** Hero toss physics: gravity (px/s²), restitution, viewport edge pad (px). */
  tossGravity: 2600,
  tossRestitution: 0.42,
  tossFloorPad: 8,
  /** Block-stage: snap threshold (px) + grid (px). */
  blockSnapThreshold: 50,
  blockGrid: 8,
} as const;

/** Physics playground game-mode tuning (see docs/HERO_PHYSICS.md). */
export const GAME = {
  /** Min relative impact speed (Matter velocity units, px/sub-step) for a
   *  word↔collider contact to count as a "bonk" — filters out gentle rest
   *  settling so a word coming to rest doesn't spam points. */
  hitSpeed: 2.4,
  /** Collider grow-pop: peak scale bump + duration (ms) on being struck. */
  hitPopScale: 1.02,
  hitPopMs: 260,
  /** Min gap (ms) between grow-pops on the same element (debounce jitter). */
  hitPopCooldownMs: 90,
} as const;

/** Physics playground slider ranges + defaults. The defaults MUST match the
 *  `GRAVITY_Y` / `RESTITUTION` constants in `lib/hooks/useTossPhysics.ts` (the
 *  engine's initial values) so the sliders start at the true rest state. */
export const PLAYGROUND = {
  gravity: { min: -3, max: 4, step: 0.1, default: 1.6 },
  bounce: { min: 0, max: 0.95, step: 0.01, default: 0.42 },
} as const;

/** Tailwind-aligned breakpoints (px), for JS where media queries are needed. */
export const BREAKPOINTS = { sm: 640, md: 768, lg: 1024, xl: 1280 } as const;

/** Shared entrance/hover animation tuning (see ScrollReveal + revision 13 polish). */
export const ANIM = {
  /** Delay (s) between each child in a staggered `ScrollReveal` group. */
  staggerStep: 0.08,
  /** Small lift (px) + rotate (deg) used by playful hover micro-interactions. */
  hoverLift: 4,
  hoverRotate: 1.5,
} as const;
