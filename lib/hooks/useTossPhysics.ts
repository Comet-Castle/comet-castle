"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { RefObject } from "react";

/** Physics mode for a tossable word. */
type TossMode = "idle" | "drag" | "fly" | "rest" | "return";

/** Per-word simulation state. Transforms are written straight to the DOM
 *  (not React state) so the rAF loop never triggers re-renders. */
interface TossItem {
  el: HTMLElement;
  dx: number;
  dy: number;
  vx: number;
  vy: number;
  rot: number;
  vr: number;
  mode: TossMode;
  /** Pointer origin (client coords) for the current drag. */
  sx: number;
  sy: number;
  /** Last pointer pos, for the "moved enough to suppress click" test. */
  pdx: number;
  pdy: number;
  moved: boolean;
  /** Recent pointer samples for throw-velocity estimation. */
  hist: Array<{ x: number; y: number; t: number }>;
}

export interface UseTossPhysicsResult {
  /** True once any word has left its idle position (drives the "Rebuild" button). */
  loose: boolean;
  /** Spring all words back to their origin. */
  rebuild: () => void;
}

/**
 * useTossPhysics — port of the mockup's `_setupHeroToss`.
 *
 * Each `[data-toss-word]` inside `containerRef` becomes grabbable: drag to
 * move, release to throw (velocity from recent pointer samples). Tossed words
 * fly under gravity, bounce off the viewport edges with restitution, settle to
 * rest on the floor, and scroll-couple (page scroll kicks loose words). The
 * `rebuild` callback springs them home. No-ops (words stay static) when
 * `enabled` is false.
 *
 * Constants mirror the mockup: gravity 2600, restitution 0.42, edge pad 8.
 */
export function useTossPhysics(
  containerRef: RefObject<HTMLElement | null>,
  enabled: boolean,
): UseTossPhysicsResult {
  const [loose, setLoose] = useState(false);
  /** Synchronous mirror of `loose` so the rAF loop can read it without state. */
  const looseRef = useRef(false);
  const itemsRef = useRef<TossItem[]>([]);
  const draggingRef = useRef<TossItem | null>(null);
  const rafRef = useRef(0);

  /** Toggle the hint/rebuild UI only when the "loose" state actually changes. */
  const updateUI = useCallback(() => {
    const anyLoose = itemsRef.current.some((it) => it.mode !== "idle");
    if (anyLoose !== looseRef.current) {
      looseRef.current = anyLoose;
      setLoose(anyLoose);
    }
  }, []);

  /** Signal the rAF loop to spring every loose word home. The loop owns ALL
   *  item mutation (kept out of callbacks so ref state isn't mutated directly). */
  const rebuildRequested = useRef(false);
  const rebuild = useCallback(() => {
    rebuildRequested.current = true;
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const sec = containerRef.current;
    if (!sec) return;
    const words = Array.from(sec.querySelectorAll<HTMLElement>("[data-toss-word]"));
    if (!words.length) return;

    // Physics constants (from the mockup).
    const G = 2600;
    const REST = 0.42;
    const FLOOR_PAD = 8;

    const items: TossItem[] = words.map((el) => ({
      el,
      dx: 0,
      dy: 0,
      vx: 0,
      vy: 0,
      rot: 0,
      vr: 0,
      mode: "idle",
      sx: 0,
      sy: 0,
      pdx: 0,
      pdy: 0,
      moved: false,
      hist: [],
    }));
    itemsRef.current = items;

    // The section may be visually scaled; convert client px → element px.
    const scaleF = () => {
      const r = sec.getBoundingClientRect();
      return sec.offsetWidth ? r.width / sec.offsetWidth : 1;
    };

    const cleanups: Array<() => void> = [];
    items.forEach((it) => {
      const el = it.el;
      el.style.cursor = "grab";
      el.style.touchAction = "none";
      el.style.userSelect = "none";
      el.style.position = "relative";
      el.style.zIndex = "1";
      el.style.willChange = "transform";

      const onDown = (e: PointerEvent) => {
        const s = scaleF();
        draggingRef.current = it;
        it.mode = "drag";
        it.moved = false;
        it.pdx = e.clientX;
        it.pdy = e.clientY;
        it.hist = [{ x: e.clientX, y: e.clientY, t: performance.now() }];
        // Record origin so dx/dy are relative to the grab point.
        it.sx = e.clientX - it.dx * s;
        it.sy = e.clientY - it.dy * s;
        try {
          el.setPointerCapture(e.pointerId);
        } catch {
          /* pointer capture is best-effort */
        }
        el.style.cursor = "grabbing";
        el.style.zIndex = "99999";
        el.style.transition = "none";
        updateUI();
        e.preventDefault();
      };

      const onMove = (e: PointerEvent) => {
        if (draggingRef.current !== it || it.mode !== "drag") return;
        const s = scaleF();
        it.dx = (e.clientX - it.sx) / s;
        it.dy = (e.clientY - it.sy) / s;
        if (Math.hypot(e.clientX - it.pdx, e.clientY - it.pdy) > 5) it.moved = true;
        it.hist.push({ x: e.clientX, y: e.clientY, t: performance.now() });
        if (it.hist.length > 6) it.hist.shift();
      };

      const onUp = () => {
        if (draggingRef.current !== it) return;
        draggingRef.current = null;
        el.style.cursor = "grab";
        // Estimate throw velocity from the recent pointer samples.
        const s = scaleF();
        const h = it.hist;
        if (h.length > 1) {
          const a = h[0];
          const b = h[h.length - 1];
          const dt = Math.max(16, b.t - a.t);
          it.vx = ((b.x - a.x) / dt) * 1000 / s;
          it.vy = ((b.y - a.y) / dt) * 1000 / s;
        }
        it.vx = Math.max(-2200, Math.min(2200, it.vx));
        it.vy = Math.max(-2200, Math.min(2200, it.vy));
        it.vr = it.vx * 0.12 + (Math.random() * 40 - 20);
        it.mode = "fly";
      };

      // Suppress the click that follows a drag (so dragging doesn't "click").
      const onClick = (e: MouseEvent) => {
        if (it.moved) {
          e.preventDefault();
          e.stopImmediatePropagation();
          it.moved = false;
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

    // Scroll coupling: page scroll injects energy into loose words.
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const d = y - lastY;
      lastY = y;
      if (!looseRef.current || !d) return;
      for (const it of items) {
        if (it.mode === "idle" || it.mode === "drag" || it.mode === "return") continue;
        it.vy += d * 3;
        it.vx += (Math.random() * 2 - 1) * Math.abs(d) * 0.5;
        it.mode = "fly";
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000);
      last = now;
      const s = scaleF();
      const pad = FLOOR_PAD * s;
      const vp = { top: 0, bottom: window.innerHeight, left: 0, right: window.innerWidth };

      // Consume a rebuild request: send every loose word back home.
      if (rebuildRequested.current) {
        rebuildRequested.current = false;
        for (const it of items) {
          if (it.mode !== "idle") it.mode = "return";
        }
      }

      for (const it of items) {
        const el = it.el;

        if (it.mode === "fly") {
          it.vy += G * dt;
          it.dx += it.vx * dt;
          it.dy += it.vy * dt;
          it.rot += it.vr * dt;
          const r = el.getBoundingClientRect();
          let onFloor = false;
          if (r.bottom > vp.bottom - pad) {
            it.dy -= (r.bottom - (vp.bottom - pad)) / s;
            it.vy = -Math.abs(it.vy) * REST;
            it.vx *= 0.9;
            it.vr *= 0.6;
            onFloor = true;
          }
          if (r.left < vp.left + pad) {
            it.dx += (vp.left + pad - r.left) / s;
            it.vx = Math.abs(it.vx) * REST;
            it.vr *= 0.7;
          }
          if (r.right > vp.right - pad) {
            it.dx -= (r.right - (vp.right - pad)) / s;
            it.vx = -Math.abs(it.vx) * REST;
            it.vr *= 0.7;
          }
          if (r.top < vp.top + pad) {
            it.dy += (vp.top + pad - r.top) / s;
            it.vy = Math.abs(it.vy) * REST;
          }
          const slow = Math.abs(it.vx) < 26 && Math.abs(it.vy) < 42;
          if (onFloor && slow) {
            it.vx *= 0.6;
            it.vr *= 0.4;
            it.vy = 0;
            it.mode = "rest";
          }
        } else if (it.mode === "rest") {
          it.dx += it.vx * dt;
          it.rot += it.vr * dt;
          it.vx *= 0.9;
          it.vr *= 0.9;
          if (Math.abs(it.vx) < 2) it.vx = 0;
          if (Math.abs(it.vr) < 2) it.vr = 0;
        } else if (it.mode === "return") {
          // Critically-damped spring back to the origin (k=stiffness, c=damping).
          const k = 120;
          const c = 16;
          it.vx += (-it.dx * k - it.vx * c) * dt;
          it.vy += (-it.dy * k - it.vy * c) * dt;
          it.vr += (-it.rot * k - it.vr * c) * dt;
          it.dx += it.vx * dt;
          it.dy += it.vy * dt;
          it.rot += it.vr * dt;
          if (
            Math.abs(it.dx) < 1.4 &&
            Math.abs(it.dy) < 1.4 &&
            Math.abs(it.rot) < 1.4 &&
            Math.abs(it.vx) < 26 &&
            Math.abs(it.vy) < 26
          ) {
            it.dx = 0;
            it.dy = 0;
            it.rot = 0;
            it.vx = 0;
            it.vy = 0;
            it.vr = 0;
            it.mode = "idle";
            el.style.transform = "";
            el.style.zIndex = "1";
            el.style.transition = "";
            // Small "landed" pop.
            el.animate([{ transform: "scale(1.1)" }, { transform: "scale(1)" }], {
              duration: 240,
              easing: "cubic-bezier(.2,1.6,.4,1)",
            });
          }
        }

        if (it.mode !== "idle") {
          // Keep loose words above following sections while they bounce/rest at
          // the viewport edge. `position: relative` is set on mount so z-index
          // applies even after the initial drag ends.
          el.style.zIndex = it.mode === "drag" ? "99999" : "9999";
          el.style.transform =
            `translate(${it.dx}px,${it.dy}px) rotate(${it.rot}deg)` +
            (it.mode === "drag" ? " scale(1.05)" : "");
        }
      }

      updateUI();
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("scroll", onScroll);
      cleanups.forEach((fn) => fn());
      // Restore elements to their un-touched state.
      for (const it of items) {
        it.el.style.transform = "";
        it.el.style.cursor = "";
        it.el.style.position = "";
        it.el.style.zIndex = "";
        it.el.style.transition = "";
        it.el.style.willChange = "";
        it.el.style.touchAction = "";
        it.el.style.userSelect = "";
      }
      itemsRef.current = [];
      looseRef.current = false;
      setLoose(false);
    };
  }, [enabled, containerRef, updateUI]);

  return { loose, rebuild };
}
