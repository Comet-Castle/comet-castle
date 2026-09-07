"use client";

import { useEffect, useRef, useState } from "react";
import { howWeBuild } from "@/lib/content";
import { BuildBlock } from "@/components/ui/BuildBlock";
import {
  useFinePointer,
  useMediaQuery,
  useReducedMotion,
} from "@/lib/hooks/useMediaQuery";

/** Absolute start positions for the interactive stage (944px-wide, mockup-faithful). */
const POSITIONS = [
  { left: 130, top: 38, rotate: -3 }, // AI-Assisted
  { left: 384, top: 28, rotate: 4 }, // You
  { left: 636, top: 42, rotate: -2 }, // Next.js
  { left: 44, top: 276, rotate: 3 }, // WordPress
  { left: 268, top: 286, rotate: -4 }, // React
  { left: 492, top: 276, rotate: 3 }, // Hosting
  { left: 716, top: 286, rotate: -3 }, // Domains
] as const;

/** Playful rotations for the static fallback grid. */
const GRID_ROTATIONS = [
  "rotate-[-3deg]",
  "rotate-[4deg]",
  "rotate-[-2deg]",
  "rotate-[3deg]",
  "rotate-[-4deg]",
  "rotate-[2deg]",
  "rotate-[-3deg]",
];

/**
 * BlockStage — the drag-and-snap "how we build" play area.
 *
 * On large (lg+) fine-pointer devices with motion allowed, the blocks are
 * freely draggable within a dashed stage and snap to neighbours (edge-align
 * within 50px) or to an 8px grid on release — a faithful port of the mockup's
 * `_setupBlocks`. Everywhere else (touch, reduced motion, narrow screens, SSR,
 * no-JS) a tidy static grid is shown instead. The drag logic writes left/top/
 * transform directly to the DOM (no per-frame React state).
 */
export function BlockStage() {
  const fine = useFinePointer();
  const reduced = useReducedMotion();
  const isLg = useMediaQuery("(min-width: 1024px)");
  const enabled = fine && !reduced && isLg;

  // Mount gate so SSR matches the first client render (grid), then enhance.
  const [mounted, setMounted] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMounted(true), []);
  const showStage = mounted && enabled;

  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!showStage) return;
    const stage = stageRef.current;
    if (!stage) return;
    const blocks = Array.from(stage.querySelectorAll<HTMLElement>("[data-stage-block]"));
    if (!blocks.length) return;

    let z = 10;
    /** Bounding box of a block in stage coordinates. */
    const geom = (el: HTMLElement) => {
      const l = parseFloat(el.style.left) || 0;
      const t = parseFloat(el.style.top) || 0;
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      return { l, t, w, h, r: l + w, b: t + h };
    };

    const cleanups: Array<() => void> = [];

    blocks.forEach((el) => {
      let dragging = false;
      let sx = 0;
      let sy = 0;
      let ox = 0;
      let oy = 0;
      el.style.cursor = "grab";
      el.style.touchAction = "none";

      const down = (e: PointerEvent) => {
        dragging = true;
        try {
          el.setPointerCapture(e.pointerId);
        } catch {
          /* pointer capture is best-effort */
        }
        sx = e.clientX;
        sy = e.clientY;
        ox = parseFloat(el.style.left) || 0;
        oy = parseFloat(el.style.top) || 0;
        el.style.zIndex = String(++z);
        el.style.transition = "transform .15s ease, box-shadow .15s ease";
        el.style.transform = "rotate(0deg) scale(1.05)";
        el.style.boxShadow = "0 26px 44px -14px rgba(0,0,0,.55)";
        el.style.cursor = "grabbing";
        el.getAnimations().forEach((a) => a.cancel());
        e.preventDefault();
      };

      const move = (e: PointerEvent) => {
        if (!dragging) return;
        const nx = Math.max(
          0,
          Math.min(stage.clientWidth - el.offsetWidth, ox + (e.clientX - sx)),
        );
        const ny = Math.max(
          0,
          Math.min(stage.clientHeight - el.offsetHeight, oy + (e.clientY - sy)),
        );
        el.style.left = `${nx}px`;
        el.style.top = `${ny}px`;
      };

      const up = () => {
        if (!dragging) return;
        dragging = false;
        el.style.cursor = "grab";
        el.style.boxShadow = "";
        const g = geom(el);
        const TH = 50;
        let snapL: number | null = null;
        let snapT: number | null = null;
        let snapped = false;
        let bestD = Infinity;

        // Snap to the nearest neighbour edge when aligned, else grid-snap.
        for (const o of blocks) {
          if (o === el) continue;
          const og = geom(o);
          const vO = Math.min(g.b, og.b) - Math.max(g.t, og.t); // vertical overlap
          const hO = Math.min(g.r, og.r) - Math.max(g.l, og.l); // horizontal overlap
          if (vO > 6) {
            let d = Math.abs(g.l - og.r);
            if (d < TH && d < bestD) {
              bestD = d;
              snapL = og.r;
              snapT = og.t;
              snapped = true;
            }
            d = Math.abs(g.r - og.l);
            if (d < TH && d < bestD) {
              bestD = d;
              snapL = og.l - g.w;
              snapT = og.t;
              snapped = true;
            }
          }
          if (hO > 6) {
            let d = Math.abs(g.t - og.b);
            if (d < TH && d < bestD) {
              bestD = d;
              snapT = og.b;
              snapL = og.l;
              snapped = true;
            }
            d = Math.abs(g.b - og.t);
            if (d < TH && d < bestD) {
              bestD = d;
              snapT = og.t - g.h;
              snapL = og.l;
              snapped = true;
            }
          }
        }

        el.style.transition =
          "transform .3s cubic-bezier(.2,1.6,.4,1), left .18s ease, top .18s ease";
        if (snapped) {
          if (snapL != null)
            el.style.left = `${Math.max(0, Math.min(stage.clientWidth - g.w, snapL))}px`;
          if (snapT != null)
            el.style.top = `${Math.max(0, Math.min(stage.clientHeight - g.h, snapT))}px`;
        } else {
          el.style.left = `${Math.round(g.l / 8) * 8}px`;
          el.style.top = `${Math.round(g.t / 8) * 8}px`;
        }
        el.style.transform = "rotate(0deg) scale(1)";
        el.animate(
          [
            { transform: "scale(1)" },
            { transform: "scale(1.07)" },
            { transform: "scale(1)" },
          ],
          { duration: 320, easing: "ease" },
        );
      };

      el.addEventListener("pointerdown", down);
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerup", up);
      el.addEventListener("lostpointercapture", up);
      cleanups.push(() => {
        el.removeEventListener("pointerdown", down);
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerup", up);
        el.removeEventListener("lostpointercapture", up);
      });
    });

    return () => cleanups.forEach((fn) => fn());
  }, [showStage]);

  // Fallback: tidy static grid (SSR / touch / reduced motion / narrow screens).
  if (!showStage) {
    return (
      <div className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 sm:gap-8 lg:grid-cols-4">
        {howWeBuild.blocks.map((block, i) => (
          <BuildBlock
            key={block.id}
            color={block.color}
            title={block.title}
            subtitle={block.subtitle}
            className={GRID_ROTATIONS[i % GRID_ROTATIONS.length]}
          />
        ))}
      </div>
    );
  }

  // Interactive stage (lg+ desktop pointer + motion).
  return (
    <div
      ref={stageRef}
      // The dashed play-area outline is a hero-word collider: tossed words can
      // land on / bounce off it. `useTossPhysics` mirrors any
      // `[data-toss-collider]` element as a static body (see the hook).
      data-toss-collider
      className="relative mx-auto h-[470px] max-w-[944px] rounded-[30px] border-2 border-dashed border-white/15"
      style={{ touchAction: "none" }}
    >
      {howWeBuild.blocks.map((block, i) => {
        const p = POSITIONS[i];
        return (
          <div
            key={block.id}
            data-stage-block
            className="absolute w-[176px]"
            style={{ left: p.left, top: p.top, transform: `rotate(${p.rotate}deg)` }}
          >
            <BuildBlock
              color={block.color}
              title={block.title}
              subtitle={block.subtitle}
              hover={false}
            />
          </div>
        );
      })}
    </div>
  );
}
