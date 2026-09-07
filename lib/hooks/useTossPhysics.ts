"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import { Bodies, Body, Composite, Constraint, Engine, Events, Vector } from "matter-js";
import type {
  Body as MatterBody,
  Constraint as MatterConstraint,
  IEventCollision,
} from "matter-js";
import { GAME } from "@/lib/constants";

export interface UseTossPhysicsResult {
  /** True once any word has left its idle position (drives the "Rebuild" button). */
  loose: boolean;
  /** Spring all words back to their origin. */
  rebuild: () => void;
  /** Game-mode score (word↔collider bonks). 0 when game mode is off. */
  score: number;
  /** Monotonic count of scoring events — bumps once per point even when several
   *  land in one frame, so the HUD can spawn one floating "+1" per hit. */
  scoreHits: number;
  /** Set world gravity (Matter units). Negative floats words up. Default GRAVITY_Y. */
  setGravity: (y: number) => void;
  /** Set the bounciness (restitution, ~0–0.95) of the word bodies live. */
  setBouncy: (r: number) => void;
  /** Drop a bomb: a physics body that falls to the bottom, rests, then detonates
   *  (blows the words radially away from where it landed). No-op if one is live. */
  dropBomb: () => void;
  /** Live bomb state for the DOM to mirror (null when no bomb). Read each frame. */
  bomb: BombState | null;
  /** Release every idle word as loose at once (instant chaos, no throw). */
  dropAll: () => void;
}

/** Live bomb render state (viewport/client coords), mirrored to the SVG prop. */
export interface BombState {
  /** Client x/y of the bomb center + its angle (deg). */
  x: number;
  y: number;
  angle: number;
  /** "falling" while it descends/rests; "boom" for the brief detonation flash. */
  phase: "falling" | "boom";
}

/** Physics mode for a tossable word (mirrors the old custom hook's states). */
type TossMode = "idle" | "drag" | "loose" | "return";

/**
 * Per-word bookkeeping. The Matter body owns position/angle/velocity; this
 * record links it back to its DOM span and its resting "home".
 */
interface TossWord {
  el: HTMLElement;
  body: MatterBody;
  mode: TossMode;
  /** Home position in viewport space (body-center), captured while idle. */
  homeX: number;
  homeY: number;
  /** Vertical nudge (px) between the body center and the span's transform
   *  origin, so visible glyphs sit on surfaces despite line-box whitespace. */
  visualOffset: number;
  /** Pointer drag bookkeeping. */
  pointerId: number | null;
  moved: boolean;
  downX: number;
  downY: number;
  /** While dragging: a stiff pin constraint anchoring the grabbed point on the
   *  body to the cursor, so the word hangs/swings from wherever it was grabbed
   *  (grab an edge → it pivots there) instead of translating rigidly. */
  drag: MatterConstraint | null;
  /** Recent pointer samples (viewport coords) for throw-velocity estimation. */
  hist: Array<{ x: number; y: number; t: number }>;
}

/** A static collision body mirroring a page element marked `data-toss-collider`. */
interface Collider {
  el: HTMLElement;
  body: MatterBody;
  /** Body dimensions (px) at creation — the reference for exact rescaling, so
   *  per-tick fitting never accumulates float drift from the live bounds. */
  baseW: number;
  baseH: number;
  /** Last-applied size, to skip rescaling when the element hasn't resized. */
  curW: number;
  curH: number;
  /** performance.now() of the last game-mode grow-pop (debounces jitter). */
  lastPopAt: number;
}

// Simulation tuning. Gravity/restitution mirror the mockup's toss feel; the rest
// keep bodies from spinning or drifting forever once they come to rest.
const GRAVITY_Y = 1.6; // Matter gravity scale (its own units, ~world-ish)
const RESTITUTION = 0.42; // bounciness — matches the old FLOOR bounce
const FRICTION = 0.08;
const FRICTION_AIR = 0.012;
const WALL_PAD = 8; // viewport edge inset (px), mirrors old FLOOR_PAD
const WALL_THICK = 200; // static wall thickness (kept off-screen)
const CHAMFER = 8; // rounded body corners → words tip/slide instead of snagging
/** Bomb blast: base impulse (Matter velocity units) at the center, and the
 *  distance (px) over which it falls off to ~nothing. Closer words fly harder. */
const BLAST_IMPULSE = 55;
const BLAST_RADIUS = 620;
/** Bomb prop (physics body): collision radius (px), the fuse it waits at rest
 *  before detonating (ms), the speed under which it counts as "at rest", and how
 *  long the flash lingers before the body/state clears (ms). */
const BOMB_RADIUS = 30;
const BOMB_FUSE_MS = 900;
const BOMB_REST_SPEED = 0.25;
const BOMB_FLASH_MS = 520;
/** Collision categories (bitmask). The bomb only collides with static bodies
 *  (walls + colliders), so it falls PAST the resting words to the floor rather
 *  than landing on the headline. Words collide with everything by default. */
const CAT_STATIC = 0x0001;
const CAT_WORD = 0x0002;
const CAT_BOMB = 0x0004;
/** Fixed physics sub-step (ms) and the cap on sub-steps per frame. A constant
 *  step keeps Matter's velocity stable (no dt-scaling blow-ups) so fast throws
 *  can't tunnel through the walls; the cap prevents a spiral after a long stall. */
const FIXED_STEP_MS = 1000 / 120;
const MAX_SUBSTEPS = 6;
/** Hard per-sub-step speed cap (px/step). Must stay well below WALL_THICK so a
 *  body can never cross a wall in a single step (anti-tunnelling backstop). */
const MAX_SPEED = 60;
/** Per-tick fraction the returning word eases toward home (kinematic lerp). */
const RETURN_LERP = 0.16;
/** A word within this much of home (px / rad) has finished returning. */
const RETURN_POS_EPS = 0.8;
const RETURN_ANG_EPS = 0.01;
/** Throw velocity is estimated in px/s then scaled into Matter's velocity units
 *  (px per fixed sub-step). Capped so a hard flick stays fast but can't approach
 *  the wall thickness in a single step (which would tunnel). */
const THROW_VEL_SCALE = 1 / 120;
const THROW_VEL_MAX = 45;
/** Scroll coupling: page scroll injects velocity into loose words. */
const SCROLL_KICK = 0.05;

/**
 * useTossPhysics — Matter.js-backed hero word toss (revision 14).
 *
 * Replaces the old bespoke rAF simulation with a small 2D rigid-body engine so
 * words gain real contacts and torque: they bounce off the viewport edges,
 * collide with any element marked `data-toss-collider` (e.g. the Work browser
 * frame), and can land on an edge and naturally tip/slide/fall off.
 *
 * Architecture (see docs/HERO_PHYSICS.md):
 * - The semantic hero text always renders; this only adds a visual transform.
 * - One dynamic Matter body per `[data-toss-word]`, sized from the *unrotated*
 *   DOM box (measured once, re-measured on resize) — never from the live
 *   rotating rect, which was the old jitter source.
 * - Static bodies for the viewport walls + each discovered collider. Their
 *   positions are refreshed from `getBoundingClientRect()` each tick so scroll
 *   keeps DOM and simulation aligned (everything lives in viewport space).
 * - Every tick we step the engine and write `translate(...) rotate(...)` to each
 *   span. The DOM mirrors physics; it never drives it.
 * - Pointer drag pins the body to the cursor (kinematic); release converts the
 *   recent pointer motion into a throw. "Rebuild" springs bodies home.
 *
 * No-ops (words stay static) when `enabled` is false.
 */
export function useTossPhysics(
  containerRef: RefObject<HTMLElement | null>,
  enabled: boolean,
  gameMode = false,
): UseTossPhysicsResult {
  const [loose, setLoose] = useState(false);
  /** Synchronous mirror of `loose` so the loop can read it without state. */
  const looseRef = useRef(false);
  const rebuildRequested = useRef(false);

  const rebuild = useCallback(() => {
    rebuildRequested.current = true;
  }, []);

  // Live tuning (gravity slider + bounciness slider). The setters write a desired
  // value into a ref; the running effect reads/applies it (engine gravity each
  // tick, restitution on the word bodies) and also applies it to bodies created
  // later. Values persist across effect re-runs so a slider setting isn't lost.
  const gravityRef = useRef(GRAVITY_Y);
  const bouncyRef = useRef(RESTITUTION);
  /** Set by the effect so the setters can touch the live engine immediately. */
  const applyGravityRef = useRef<((y: number) => void) | null>(null);
  const applyBouncyRef = useRef<((r: number) => void) | null>(null);

  const setGravity = useCallback((y: number) => {
    gravityRef.current = y;
    applyGravityRef.current?.(y);
  }, []);
  const setBouncy = useCallback((r: number) => {
    bouncyRef.current = r;
    applyBouncyRef.current?.(r);
  }, []);

  // Imperative actions wired to the running effect (null when not mounted).
  const dropBombRef = useRef<(() => void) | null>(null);
  const dropAllRef = useRef<(() => void) | null>(null);
  const dropBomb = useCallback(() => {
    dropBombRef.current?.();
  }, []);
  const dropAll = useCallback(() => {
    dropAllRef.current?.();
  }, []);
  // Live bomb render state (mirrored from the physics body each tick).
  const [bomb, setBomb] = useState<BombState | null>(null);

  // Game-mode score. Counted synchronously in the collision handler (refs), then
  // pushed to React state on change so the HUD re-renders without per-hit churn.
  const [score, setScore] = useState(0);
  const [scoreHits, setScoreHits] = useState(0);
  const scoreRef = useRef(0);
  const hitsRef = useRef(0);
  /** Synchronous mirror of the `gameMode` prop for the collision handler. */
  const gameModeRef = useRef(gameMode);

  // Toggling game mode (on OR off) syncs the handler's flag and resets the
  // score — it never persists across toggles.
  useEffect(() => {
    gameModeRef.current = gameMode;
    scoreRef.current = 0;
    hitsRef.current = 0;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setScore(0);
    setScoreHits(0);
  }, [gameMode]);

  useEffect(() => {
    if (!enabled) return;
    const sec = containerRef.current;
    if (!sec) return;
    const wordEls = Array.from(sec.querySelectorAll<HTMLElement>("[data-toss-word]"));
    if (!wordEls.length) return;

    // --- Engine -------------------------------------------------------------
    const engine = Engine.create();
    // Start from the current slider values (persist across effect re-runs).
    engine.gravity.y = gravityRef.current;
    // Never sleep bodies: the viewport floor moves as the user scrolls, and a
    // settled word must keep tracking the (descending) floor rather than freeze
    // mid-page. Sleeping would leave rested words stuck at an old position.
    engine.enableSleeping = false;
    const world = engine.world;

    /** Toggle the hint/rebuild UI only when the loose state actually changes. */
    const syncLooseUI = () => {
      const any = words.some((w) => w.mode !== "idle");
      if (any !== looseRef.current) {
        looseRef.current = any;
        setLoose(any);
      }
    };

    /** Push score/hit counters to React state only when they change (the
     *  collision handler mutates the refs synchronously; this runs per frame). */
    let lastHits = hitsRef.current;
    const syncScore = () => {
      if (hitsRef.current !== lastHits) {
        lastHits = hitsRef.current;
        setScore(scoreRef.current);
        setScoreHits(hitsRef.current);
      }
    };

    // The whole simulation runs in PAGE (document) coordinates — viewport client
    // coords plus the scroll offset. Page coords don't move as the user scrolls,
    // so a word's captured "home" stays fixed and the DOM transform (which is
    // relative to the span's own scrolling layout box) stays correct at any
    // scroll position. Client rects + pointer events are converted on the way in.
    const scrollX = () => window.scrollX;
    const scrollY = () => window.scrollY;

    // Measure a word's SETTLED layout box (its resting position), ignoring any
    // active entrance animation. The hero words mount mid `cc-drop-in`, which
    // starts at translateY(-46px); reading getBoundingClientRect() during it
    // would bake that offset into the body's "home", leaving the word ~46px too
    // low forever. Suppressing the animation + forcing reflow yields the true
    // resting rect. (Only used at setup/resize, never in the hot loop.)
    const settledRect = (el: HTMLElement): DOMRect => {
      const prev = el.style.animation;
      el.style.animation = "none";
      // Force layout so the animation-free position is what we read.
      void el.offsetWidth;
      const r = el.getBoundingClientRect();
      el.style.animation = prev;
      return r;
    };

    // --- Words --------------------------------------------------------------
    // Measure each word from its natural, unrotated layout box, then create a
    // chamfered-rectangle body centered on it (in page coordinates).
    const words: TossWord[] = wordEls.map((el) => {
      el.style.touchAction = "none";
      el.style.userSelect = "none";
      el.style.cursor = "grab";
      el.style.willChange = "transform";
      // `position: relative` so the words' z-index actually applies — otherwise a
      // tossed/loose word paints in DOM order and can slide BEHIND later elements
      // (e.g. the hero lede paragraph). Base z-index keeps them above sibling copy.
      el.style.position = "relative";
      el.style.zIndex = "1";

      const r = settledRect(el);
      // Fit the collision box to the VISIBLE INK, not the line box. Measuring the
      // rendered glyphs (canvas pixel scan) at hero size showed the ink occupies
      // roughly the band [0.05h, 0.80h] within the element box — the line box
      // adds ~0.05h of slack above the caps and ~0.20h of empty space below the
      // baseline. Sizing the body to that band (and centering it there) makes a
      // resting word sit on its letters instead of ~17px too low, so it isn't
      // half-clipped at the viewport floor. See docs/HERO_PHYSICS.md.
      const INK_TOP = 0.05;
      const INK_BOTTOM = 0.8;
      const bodyH = r.height * (INK_BOTTOM - INK_TOP);
      // Body center relative to the element center, in px (negative = above).
      const visualOffset = r.height * (0.5 - (INK_TOP + INK_BOTTOM) / 2);
      // Page coords: add the current scroll offset to the client rect.
      const cx = r.left + r.width / 2 + scrollX();
      const cy = r.top + r.height / 2 - visualOffset + scrollY();
      const body = Bodies.rectangle(cx, cy, r.width, bodyH, {
        label: "toss-word", // identifies word bodies in collision events
        chamfer: { radius: CHAMFER },
        restitution: bouncyRef.current, // live-tuned by the bounciness slider
        friction: FRICTION,
        frictionAir: FRICTION_AIR,
        sleepThreshold: 40,
        // Words collide with everything EXCEPT the bomb (which passes through).
        collisionFilter: { category: CAT_WORD, mask: CAT_STATIC | CAT_WORD },
      });
      // Idle words are frozen (static) so layout owns them until first grab.
      Body.setStatic(body, true);
      Composite.add(world, body);

      return {
        el,
        body,
        mode: "idle" as TossMode,
        homeX: cx,
        homeY: cy,
        visualOffset,
        pointerId: null,
        moved: false,
        downX: 0,
        downY: 0,
        drag: null,
        hist: [],
      };
    });

    // Wire the live-tuning setters to this running engine. Gravity is applied to
    // the engine (and re-asserted each tick in case Matter resets it); bounciness
    // is applied to every existing word body now and to new ones at creation.
    applyGravityRef.current = (y: number) => {
      engine.gravity.y = y;
    };
    applyBouncyRef.current = (r: number) => {
      for (const w of words) w.body.restitution = r;
    };

    // --- Viewport walls (static) -------------------------------------------
    // Four static bodies just outside the padded viewport. Recentered on resize.
    const mkWall = () => {
      const b = Bodies.rectangle(0, 0, 10, 10, {
        isStatic: true,
        restitution: RESTITUTION,
      });
      Composite.add(world, b);
      return b;
    };
    const walls = { top: mkWall(), bottom: mkWall(), left: mkWall(), right: mkWall() };

    // Natural document height, captured while every word is idle (so the toss
    // layer isn't inflating it). The bottom wall is clamped to this so a word can
    // never rest *below* the original page bottom. Without the clamp, a resting
    // word's transformed box extends the scrollable overflow; each micro-jiggle
    // nudges it lower, which grows the page, which drops the viewport floor
    // (walls track scrollY+innerHeight), which lets it drift again — an infinite
    // page-growth / scroll loop. Recomputed on resize (still with words idle-ish;
    // if stale it only ever *under*-bounds, which is safe).
    const docHeight = () => document.documentElement.scrollHeight;
    let docHeight0 = docHeight();

    // Walls bound the *visible viewport*, expressed in page coords, so they
    // follow the scroll (called every tick). Words can never leave what's on
    // screen — they settle at the bottom of the current view, not the document.
    const layoutWalls = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const ox = scrollX();
      const oy = scrollY();
      const p = WALL_PAD;
      const t = WALL_THICK;
      // Bottom wall's inner face: the padded viewport floor, but never past the
      // natural document bottom (kills the infinite-scroll feedback loop).
      const floorInner = Math.min(oy + h - p, docHeight0 - p);
      // Position + resize each wall so its inner face sits at the padded edge.
      const set = (b: MatterBody, x: number, y: number, bw: number, bh: number) => {
        Body.setPosition(b, { x, y });
        // Rescale from current bounds to the target size.
        const cur = b.bounds;
        const sx = bw / (cur.max.x - cur.min.x);
        const sy = bh / (cur.max.y - cur.min.y);
        Body.scale(b, sx, sy);
        Body.setPosition(b, { x, y });
      };
      set(walls.top, ox + w / 2, oy + p - t / 2, w, t);
      set(walls.bottom, ox + w / 2, floorInner + t / 2, w, t);
      set(walls.left, ox + p - t / 2, oy + h / 2, t, h);
      set(walls.right, ox + w - p + t / 2, oy + h / 2, t, h);
    };
    layoutWalls();

    // --- Element colliders (static, refreshed from the DOM) -----------------
    // Discovered live so late-mounted elements (the ssr:false carousel frame)
    // are picked up. Each maps a `data-toss-collider` element → a static body
    // whose position/size we refresh from its rect every tick.
    const colliders: Collider[] = [];
    const knownColliderEls = new Set<HTMLElement>();
    /** Fast body→collider lookup for the collision handler (grow-pop target). */
    const colliderByBody = new Map<MatterBody, Collider>();

    /** Reposition (and, only when it actually resized, resize) a collider body to
     *  match its element's rect in page coords. Repositioning is exact and cheap;
     *  resizing is done from the stored base size so repeated calls never
     *  accumulate `Body.scale` float drift. Degenerate rects (0×0 during the
     *  carousel's swap animation / hydration) are ignored so a transient bad
     *  reading can't corrupt the body — the top face stays put under the words. */
    const fitCollider = (c: Collider) => {
      const r = c.el.getBoundingClientRect();
      if (r.width <= 1 || r.height <= 1) return;
      // Resize only on a real change, scaling from the current size to the target.
      if (Math.abs(r.width - c.curW) > 0.5 || Math.abs(r.height - c.curH) > 0.5) {
        Body.scale(c.body, r.width / c.curW, r.height / c.curH);
        c.curW = r.width;
        c.curH = r.height;
      }
      Body.setPosition(c.body, {
        x: r.left + r.width / 2 + scrollX(),
        y: r.top + r.height / 2 + scrollY(),
      });
    };

    const scanColliders = () => {
      // Prune colliders whose element left the DOM. The carousel is `ssr:false`,
      // so its BrowserFrame (a `data-toss-collider`) is REPLACED on hydration:
      // the old element detaches and its body would otherwise linger frozen at a
      // stale position (getBoundingClientRect() on a detached node returns 0, so
      // fitCollider skips it), leaving words resting on an invisible ghost body
      // above the real frame. Remove those so only live frames are colliders.
      for (let i = colliders.length - 1; i >= 0; i--) {
        const c = colliders[i];
        if (!c.el.isConnected) {
          Composite.remove(world, c.body);
          knownColliderEls.delete(c.el);
          colliderByBody.delete(c.body);
          colliders.splice(i, 1);
        }
      }
      const els = document.querySelectorAll<HTMLElement>("[data-toss-collider]");
      els.forEach((el) => {
        if (knownColliderEls.has(el)) return;
        const r = el.getBoundingClientRect();
        if (r.width <= 1 || r.height <= 1) return;
        knownColliderEls.add(el);
        const body = Bodies.rectangle(
          r.left + r.width / 2 + scrollX(),
          r.top + r.height / 2 + scrollY(),
          r.width,
          r.height,
          {
            label: "toss-collider",
            isStatic: true,
            chamfer: { radius: 16 },
            restitution: RESTITUTION,
          },
        );
        Composite.add(world, body);
        const collider: Collider = {
          el,
          body,
          baseW: r.width,
          baseH: r.height,
          curW: r.width,
          curH: r.height,
          lastPopAt: 0,
        };
        colliders.push(collider);
        colliderByBody.set(body, collider);
      });
    };
    scanColliders();
    // Re-scan periodically for late-mounted / swapped colliders (carousel hydration).
    const colliderScan = window.setInterval(scanColliders, 500);

    // --- Game mode: score word↔collider bonks -------------------------------
    // One point per bonk with a re-arm on separation: a (word, collider) pair
    // scores when it first touches, then can't score again until it separates
    // (`collisionEnd` drops it from `touching`). Gentle rest-settling contacts
    // are filtered by an impact-speed threshold. The struck collider element
    // plays a tiny elastic grow-pop to acknowledge the hit.
    const touching = new Set<string>(); // Matter pair ids currently in contact

    /** Play the ~1–2% elastic scale bump on a struck collider (debounced). It's
     *  composited onto any existing CSS transform (e.g. the email card's rotate)
     *  so the grow-pop doesn't clobber it. */
    const growPop = (c: Collider) => {
      const now = performance.now();
      if (now - c.lastPopAt < GAME.hitPopCooldownMs) return;
      c.lastPopAt = now;
      c.el.animate(
        [
          { transform: "scale(1)" },
          { transform: `scale(${GAME.hitPopScale})` },
          { transform: "scale(1)" },
        ],
        {
          duration: GAME.hitPopMs,
          easing: "cubic-bezier(.2,1.6,.4,1)",
          composite: "add",
        },
      );
    };

    /** Resolve a colliding pair into its (word, collider) roles, or null. */
    const wordColliderPair = (a: MatterBody, b: MatterBody) => {
      if (a.label === "toss-word" && b.label === "toss-collider") return { collider: b };
      if (b.label === "toss-word" && a.label === "toss-collider") return { collider: a };
      return null;
    };

    const onCollisionStart = (e: IEventCollision<Engine>) => {
      if (!gameModeRef.current) return;
      for (const pair of e.pairs) {
        const roles = wordColliderPair(pair.bodyA, pair.bodyB);
        if (!roles) continue;
        touching.add(pair.id);
        // Filter out gentle rest-settling: require a real impact speed.
        const speed = Math.max(pair.bodyA.speed, pair.bodyB.speed);
        if (speed < GAME.hitSpeed) continue;
        const c = colliderByBody.get(roles.collider);
        if (!c) continue;
        scoreRef.current += 1;
        hitsRef.current += 1;
        growPop(c);
      }
    };
    const onCollisionEnd = (e: IEventCollision<Engine>) => {
      for (const pair of e.pairs) touching.delete(pair.id);
    };
    Events.on(engine, "collisionStart", onCollisionStart);
    Events.on(engine, "collisionEnd", onCollisionEnd);

    // --- Pointer drag -------------------------------------------------------
    // Grabbing pins the exact grabbed point on the body to the cursor with a
    // stiff constraint, leaving the body DYNAMIC so gravity swings the rest of
    // the word around that pin (grab an edge → it pivots there). On release we
    // drop the constraint and convert recent pointer motion into a throw.
    const cleanups: Array<() => void> = [];

    /** Page-space cursor point for a pointer event. */
    const pagePt = (e: PointerEvent) => ({
      x: e.clientX + scrollX(),
      y: e.clientY + scrollY(),
    });

    words.forEach((w) => {
      const el = w.el;

      const onDown = (e: PointerEvent) => {
        w.pointerId = e.pointerId;
        w.moved = false;
        w.downX = e.clientX;
        w.downY = e.clientY;
        w.hist = [{ x: e.clientX, y: e.clientY, t: performance.now() }];
        w.mode = "drag";
        // Body stays dynamic so it hangs/swings under gravity from the pin.
        Body.setStatic(w.body, false);
        // The grabbed point in the body's LOCAL frame (relative to center, with
        // the body's rotation removed) — this is what the pin holds, so it stays
        // the grab point even as the word rotates.
        const g = pagePt(e);
        const local = Vector.rotate(
          { x: g.x - w.body.position.x, y: g.y - w.body.position.y },
          -w.body.angle,
        );
        w.drag = Constraint.create({
          pointA: g, // world anchor, moved to the cursor each pointermove
          bodyB: w.body,
          pointB: local, // fixed grabbed point on the body
          stiffness: 0.9,
          damping: 0.35,
          length: 0,
        });
        Composite.add(world, w.drag);
        try {
          el.setPointerCapture(e.pointerId);
        } catch {
          /* best-effort */
        }
        el.style.cursor = "grabbing";
        syncLooseUI();
        e.preventDefault();
      };

      const onMove = (e: PointerEvent) => {
        if (w.pointerId !== e.pointerId || w.mode !== "drag" || !w.drag) return;
        // Move the pin's world anchor to the cursor; the constraint pulls the
        // grabbed point there and gravity handles the swing.
        w.drag.pointA = pagePt(e);
        if (Math.hypot(e.clientX - w.downX, e.clientY - w.downY) > 5) w.moved = true;
        w.hist.push({ x: e.clientX, y: e.clientY, t: performance.now() });
        if (w.hist.length > 6) w.hist.shift();
      };

      const onUp = (e: PointerEvent) => {
        if (w.pointerId !== e.pointerId) return;
        w.pointerId = null;
        el.style.cursor = "grab";
        // Drop the pin; the body keeps its swing momentum, plus we add the throw.
        if (w.drag) {
          Composite.remove(world, w.drag);
          w.drag = null;
        }
        const h = w.hist;
        let vx = 0;
        let vy = 0;
        if (h.length > 1) {
          const a = h[0];
          const b = h[h.length - 1];
          const dt = Math.max(16, b.t - a.t); // ms
          vx = ((b.x - a.x) / dt) * 1000 * THROW_VEL_SCALE;
          vy = ((b.y - a.y) / dt) * 1000 * THROW_VEL_SCALE;
        }
        vx = Math.max(-THROW_VEL_MAX, Math.min(THROW_VEL_MAX, vx));
        vy = Math.max(-THROW_VEL_MAX, Math.min(THROW_VEL_MAX, vy));
        // Blend the throw with the body's existing swing velocity so releasing
        // mid-swing feels continuous; keep whatever spin the swing built up.
        const sv = w.body.velocity;
        Body.setVelocity(w.body, {
          x: Math.max(-THROW_VEL_MAX, Math.min(THROW_VEL_MAX, vx + sv.x * 0.5)),
          y: Math.max(-THROW_VEL_MAX, Math.min(THROW_VEL_MAX, vy + sv.y * 0.5)),
        });
        Body.setAngularVelocity(w.body, w.body.angularVelocity + vx * 0.004);
        w.mode = "loose";
      };

      // Suppress the click that follows a real drag (so dragging isn't a click).
      const onClick = (ev: MouseEvent) => {
        if (w.moved) {
          ev.preventDefault();
          ev.stopImmediatePropagation();
          w.moved = false;
        }
      };

      el.addEventListener("pointerdown", onDown);
      el.addEventListener("pointermove", onMove);
      el.addEventListener("pointerup", onUp);
      el.addEventListener("lostpointercapture", onUp);
      el.addEventListener("click", onClick, true);
      cleanups.push(() => {
        el.removeEventListener("pointerdown", onDown);
        el.removeEventListener("pointermove", onMove);
        el.removeEventListener("pointerup", onUp);
        el.removeEventListener("lostpointercapture", onUp);
        el.removeEventListener("click", onClick, true);
      });
    });

    // --- Imperative actions (bomb, drop-all) --------------------------------
    /** Ensure a word is a live dynamic body (used before applying an impulse). */
    const makeLoose = (w: TossWord) => {
      if (w.drag) return; // being dragged — leave the pin alone
      Body.setStatic(w.body, false);
      w.mode = "loose";
    };

    // Bomb: a real physics body that falls, collides with walls/colliders AND the
    // words (a full peer), can be grabbed + thrown like a word, and — once at rest
    // and not held — detonates after a fuse, blasting the words radially away.
    interface Bomb {
      body: MatterBody;
      /** ms of continuous "at rest" needed before it detonates (the fuse). */
      restMs: number;
      /** performance.now() when the current at-rest streak began (0 = moving/held). */
      restedAt: number;
      detonated: boolean;
      /** Drag constraint while grabbed (null = not held); pointer id + samples. */
      drag: MatterConstraint | null;
      pointerId: number | null;
      hist: Array<{ x: number; y: number; t: number }>;
    }
    let activeBomb: Bomb | null = null;

    /** Blow every word radially away from a page point (linear distance falloff). */
    const blastFrom = (bx: number, by: number) => {
      for (const w of words) {
        makeLoose(w);
        const b = w.body;
        let dx = b.position.x - bx;
        let dy = b.position.y - by;
        const dist = Math.hypot(dx, dy) || 1;
        dx /= dist;
        dy /= dist;
        const falloff = Math.max(0.15, 1 - dist / BLAST_RADIUS);
        const power = BLAST_IMPULSE * falloff;
        Body.setVelocity(b, {
          x: b.velocity.x + dx * power,
          y: b.velocity.y + dy * power,
        });
        Body.setAngularVelocity(b, b.angularVelocity + (Math.random() * 0.3 - 0.15));
      }
      syncLooseUI();
    };

    dropBombRef.current = () => {
      if (activeBomb) return; // one at a time
      // Spawn at top-center of the current viewport, in page coords.
      const px = scrollX() + window.innerWidth / 2 + (Math.random() * 60 - 30);
      const py = scrollY() + 40;
      const body = Bodies.circle(px, py, BOMB_RADIUS, {
        label: "toss-bomb",
        restitution: 0.28,
        friction: 0.05,
        frictionAir: 0.0015,
        density: 0.02,
        // Collides with everything (walls, colliders, and the words) — a full peer.
        collisionFilter: { category: CAT_BOMB, mask: CAT_STATIC | CAT_WORD | CAT_BOMB },
      });
      Composite.add(world, body);
      activeBomb = {
        body,
        restMs: BOMB_FUSE_MS,
        restedAt: 0,
        detonated: false,
        drag: null,
        pointerId: null,
        hist: [],
      };
    };

    /** Advance the bomb each tick: detect rest, run the fuse, then detonate. The
     *  fuse is paused while the bomb is held (dragged). */
    const updateBomb = (now: number) => {
      const bomb = activeBomb;
      if (!bomb || bomb.detonated) return;
      const b = bomb.body;
      const speed = Math.hypot(b.velocity.x, b.velocity.y);
      if (bomb.drag) {
        bomb.restedAt = 0; // held → fuse paused
      } else if (speed < BOMB_REST_SPEED) {
        if (!bomb.restedAt) bomb.restedAt = now;
        if (now - bomb.restedAt >= bomb.restMs) {
          // Detonate from the bomb's page position.
          bomb.detonated = true;
          blastFrom(b.position.x, b.position.y);
          // Report the boom (client coords) then remove the body shortly after.
          setBomb({
            x: b.position.x - scrollX(),
            y: b.position.y - scrollY(),
            angle: 0,
            phase: "boom",
          });
          Composite.remove(world, b);
          const done = window.setTimeout(() => {
            activeBomb = null;
            setBomb(null);
          }, BOMB_FLASH_MS);
          cleanups.push(() => window.clearTimeout(done));
        }
      } else {
        bomb.restedAt = 0; // still moving — reset the fuse
      }
    };

    // Bomb dragging: the bomb has no DOM element of its own, so we hit-test
    // document-level pointer events against its screen position (it's a circle,
    // so hit-test = distance to center). Grabbing pins it to the cursor with a
    // constraint (like a word); releasing throws it from recent pointer motion.
    const onBombDown = (e: PointerEvent) => {
      const bomb = activeBomb;
      if (!bomb || bomb.detonated || bomb.drag) return;
      const cx = bomb.body.position.x - scrollX();
      const cy = bomb.body.position.y - scrollY();
      if (Math.hypot(e.clientX - cx, e.clientY - cy) > BOMB_RADIUS + 8) return; // missed
      const g = { x: e.clientX + scrollX(), y: e.clientY + scrollY() };
      const local = Vector.rotate(
        { x: g.x - bomb.body.position.x, y: g.y - bomb.body.position.y },
        -bomb.body.angle,
      );
      bomb.pointerId = e.pointerId;
      bomb.hist = [{ x: e.clientX, y: e.clientY, t: performance.now() }];
      bomb.drag = Constraint.create({
        pointA: g,
        bodyB: bomb.body,
        pointB: local,
        stiffness: 0.9,
        damping: 0.35,
        length: 0,
      });
      Composite.add(world, bomb.drag);
      Body.setVelocity(bomb.body, { x: 0, y: 0 });
      e.preventDefault();
    };
    const onBombMove = (e: PointerEvent) => {
      const bomb = activeBomb;
      if (!bomb || bomb.pointerId !== e.pointerId || !bomb.drag) return;
      bomb.drag.pointA = { x: e.clientX + scrollX(), y: e.clientY + scrollY() };
      bomb.hist.push({ x: e.clientX, y: e.clientY, t: performance.now() });
      if (bomb.hist.length > 6) bomb.hist.shift();
    };
    const onBombUp = (e: PointerEvent) => {
      const bomb = activeBomb;
      if (!bomb || bomb.pointerId !== e.pointerId) return;
      bomb.pointerId = null;
      if (bomb.drag) {
        Composite.remove(world, bomb.drag);
        bomb.drag = null;
      }
      // Throw from recent pointer motion (same estimate as words).
      const h = bomb.hist;
      if (h.length > 1) {
        const a = h[0];
        const b = h[h.length - 1];
        const dt = Math.max(16, b.t - a.t);
        let vx = ((b.x - a.x) / dt) * 1000 * THROW_VEL_SCALE;
        let vy = ((b.y - a.y) / dt) * 1000 * THROW_VEL_SCALE;
        vx = Math.max(-THROW_VEL_MAX, Math.min(THROW_VEL_MAX, vx));
        vy = Math.max(-THROW_VEL_MAX, Math.min(THROW_VEL_MAX, vy));
        Body.setVelocity(bomb.body, { x: vx, y: vy });
      }
    };
    document.addEventListener("pointerdown", onBombDown);
    document.addEventListener("pointermove", onBombMove);
    document.addEventListener("pointerup", onBombUp);
    cleanups.push(() => {
      document.removeEventListener("pointerdown", onBombDown);
      document.removeEventListener("pointermove", onBombMove);
      document.removeEventListener("pointerup", onBombUp);
    });

    // Drop-all: release every idle word at once with a tiny random nudge so they
    // don't all fall in a dead-straight line.
    dropAllRef.current = () => {
      for (const w of words) {
        if (w.mode !== "idle") continue;
        makeLoose(w);
        Body.setVelocity(w.body, { x: Math.random() * 4 - 2, y: 0 });
      }
      syncLooseUI();
    };

    // --- Scroll coupling ----------------------------------------------------
    // Page scroll kicks loose words (keeps the old "scroll stirs them" feel).
    // Colliders are re-fit each tick, so their bodies follow the scroll anyway.
    let lastScrollY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const d = y - lastScrollY;
      lastScrollY = y;
      if (!looseRef.current || !d) return;
      for (const w of words) {
        if (w.mode !== "loose") continue;
        Body.setVelocity(w.body, {
          x: w.body.velocity.x + (Math.random() * 2 - 1) * Math.abs(d) * SCROLL_KICK,
          y: w.body.velocity.y + d * SCROLL_KICK,
        });
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    const onResize = () => {
      // Refresh the document-height baseline only when nothing is loose (so the
      // toss layer isn't inflating the measurement). If words are out, keep the
      // old baseline — it only ever under-bounds the floor, which is safe.
      if (!looseRef.current) docHeight0 = docHeight();
      layoutWalls();
      // Re-home each idle word to its new layout position (page coords).
      for (const w of words) {
        if (w.mode !== "idle") continue;
        const r = settledRect(w.el);
        w.homeX = r.left + r.width / 2 + scrollX();
        w.homeY = r.top + r.height / 2 - w.visualOffset + scrollY();
        Body.setPosition(w.body, { x: w.homeX, y: w.homeY });
      }
    };
    window.addEventListener("resize", onResize);

    // --- Main loop ----------------------------------------------------------
    let raf = 0;
    let last = performance.now();
    let stepAccum = 0; // ms of simulation time owed, drained in fixed sub-steps
    const tick = (now: number) => {
      const dt = Math.min(64, now - last);
      last = now;

      // Consume a rebuild request → send every loose word home. Returning words
      // are made STATIC and kinematically lerped home (below); a dynamic spring
      // would fight gravity and stall mid-air, so we drive position directly.
      if (rebuildRequested.current) {
        rebuildRequested.current = false;
        for (const w of words) {
          if (w.mode !== "idle") {
            w.mode = "return";
            Body.setStatic(w.body, true);
            Body.setVelocity(w.body, { x: 0, y: 0 });
            Body.setAngularVelocity(w.body, 0);
          }
        }
      }

      // Keep the document-height baseline current while nothing is loose, so
      // late-loading content (e.g. the ssr:false carousel) extends the floor
      // bound. Grow-only + idle-gated so a loose word's own inflation is never
      // baked in. `looseRef` is synced by syncLooseUI() at the end of each tick.
      if (!looseRef.current) {
        const h = docHeight();
        if (h > docHeight0) docHeight0 = h;
      }

      // Walls + colliders live in page coords but track viewport-relative /
      // scrolling elements, so refresh their positions every tick. This is what
      // makes loose words settle at the bottom of the *current view* and keeps
      // the frame collider under the words as the page scrolls.
      layoutWalls();
      for (const c of colliders) fitCollider(c);

      // Drive "return" words kinematically: lerp the static body's position and
      // angle toward home each tick (no gravity, no integration to fight). The
      // angle is unwrapped to the shortest path so a word that spun ~360° eases
      // back the short way instead of unwinding fully.
      for (const w of words) {
        if (w.mode !== "return") continue;
        const b = w.body;
        const dx = w.homeX - b.position.x;
        const dy = w.homeY - b.position.y;
        // Shortest angular distance to 0, in (-π, π].
        let da = -b.angle;
        da = Math.atan2(Math.sin(da), Math.cos(da));
        Body.setPosition(b, {
          x: b.position.x + dx * RETURN_LERP,
          y: b.position.y + dy * RETURN_LERP,
        });
        Body.setAngle(b, b.angle + da * RETURN_LERP);
        if (
          Math.abs(dx) < RETURN_POS_EPS &&
          Math.abs(dy) < RETURN_POS_EPS &&
          Math.abs(da) < RETURN_ANG_EPS
        ) {
          Body.setPosition(b, { x: w.homeX, y: w.homeY });
          Body.setAngle(b, 0);
          w.mode = "idle";
          w.el.style.transform = "";
          w.el.style.zIndex = "1"; // back to the base (still above sibling copy)
          // Small "landed" pop, matching the old rebuild feel.
          w.el.animate([{ transform: "scale(1.1)" }, { transform: "scale(1)" }], {
            duration: 240,
            easing: "cubic-bezier(.2,1.6,.4,1)",
          });
        }
      }

      // Step the engine at a FIXED sub-timestep. Matter scales velocity by
      // (delta / lastDelta) between updates, so a variable rAF dt (or a stall
      // right after a fast throw) could momentarily balloon a body's speed and
      // let it tunnel straight through the thin viewport walls — that's what
      // sent hard-thrown words flying off the top of the page. A constant step
      // keeps velocity honest, and capping the number of sub-steps avoids a
      // spiral-of-death after a long frame.
      stepAccum += dt;
      let steps = 0;
      while (stepAccum >= FIXED_STEP_MS && steps < MAX_SUBSTEPS) {
        // Hard speed clamp before each sub-step: no matter how Matter's Verlet
        // integrator or gravity compound, a body can't move more than
        // MAX_SPEED px in one FIXED_STEP, which is well under the wall thickness
        // — so fast throws bounce off the edges instead of tunnelling through.
        for (const w of words) {
          if (w.mode !== "loose") continue;
          const v = w.body.velocity;
          const sp = Math.hypot(v.x, v.y);
          if (sp > MAX_SPEED) {
            const k = MAX_SPEED / sp;
            Body.setVelocity(w.body, { x: v.x * k, y: v.y * k });
          }
        }
        Engine.update(engine, FIXED_STEP_MS);
        stepAccum -= FIXED_STEP_MS;
        steps++;
      }
      if (steps === MAX_SUBSTEPS) stepAccum = 0; // drop backlog after a big stall

      // Hard floor safety net: no word may end up BELOW the floor line, no matter
      // how it got there (dragged past it, tunnelled, spawned low, etc.). The
      // static floor wall only stops bodies that approach from above; a body that
      // is already beneath it would fall forever and inflate the page infinitely.
      // Clamp any such body back to the floor and kill its downward velocity.
      {
        const floorLine = Math.min(
          scrollY() + window.innerHeight - WALL_PAD,
          docHeight0 - WALL_PAD,
        );
        for (const w of words) {
          if (w.mode === "idle" || w.mode === "return" || w.drag) continue;
          const b = w.body;
          const halfH = (b.bounds.max.y - b.bounds.min.y) / 2;
          const maxCenterY = floorLine - halfH;
          if (b.position.y > maxCenterY) {
            Body.setPosition(b, { x: b.position.x, y: maxCenterY });
            if (b.velocity.y > 0) Body.setVelocity(b, { x: b.velocity.x, y: 0 });
          }
        }
      }

      // Mirror physics → DOM. The span's transform origin is its own layout
      // box center; the body center sits `visualOffset` above that, so add it
      // back when converting body position → translate.
      for (const w of words) {
        if (w.mode === "idle") continue;
        const b = w.body;
        const tx = b.position.x - w.homeX;
        const ty = b.position.y - w.homeY;
        const deg = (b.angle * 180) / Math.PI;
        w.el.style.zIndex = w.mode === "drag" ? "99999" : "9999";
        w.el.style.transform =
          `translate(${tx}px,${ty}px) rotate(${deg}deg)` +
          (w.mode === "drag" ? " scale(1.05)" : "");
      }

      // Advance the bomb (rest detection → fuse → detonate) and mirror its live
      // position to the DOM while it's still falling/resting. `updateBomb` clears
      // the state on detonation, so only mirror when it hasn't detonated yet.
      updateBomb(now);
      if (activeBomb && !activeBomb.detonated) {
        const pos = activeBomb.body.position;
        setBomb({
          x: pos.x - scrollX(),
          y: pos.y - scrollY(),
          angle: (activeBomb.body.angle * 180) / Math.PI,
          phase: "falling",
        });
      }

      syncLooseUI();
      syncScore();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.clearInterval(colliderScan);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      Events.off(engine, "collisionStart", onCollisionStart);
      Events.off(engine, "collisionEnd", onCollisionEnd);
      applyGravityRef.current = null;
      applyBouncyRef.current = null;
      dropBombRef.current = null;
      dropAllRef.current = null;
      cleanups.forEach((fn) => fn());
      Composite.clear(world, false);
      Engine.clear(engine);
      for (const w of words) {
        w.el.style.transform = "";
        w.el.style.cursor = "";
        w.el.style.zIndex = "";
        w.el.style.position = "";
        w.el.style.willChange = "";
        w.el.style.touchAction = "";
        w.el.style.userSelect = "";
      }
      looseRef.current = false;
      setLoose(false);
    };
  }, [enabled, containerRef]);

  return {
    loose,
    rebuild,
    score,
    scoreHits,
    setGravity,
    setBouncy,
    dropBomb,
    bomb,
    dropAll,
  };
}
