"use client";

import { useEffect, useMemo, useRef } from "react";
import { COLORS, TIMING } from "@/lib/constants";
import { useReducedMotion } from "@/lib/hooks/useMediaQuery";

/** SVG canvas width/height (user units); the divider's band is `H` tall. */
const W = 1440;
const H = 72;
/** Number of sample points along the seam. */
const N = 72;

/** Colours wiped across the seam in sequence (brand triad), one at a time. */
const SEAM_COLORS = [COLORS.blue, COLORS.red, COLORS.yellow];

/** ms per colour wipe (half the mockup's draw speed, per request). */
const DRAW = TIMING.waveDraw * 2;

/**
 * Seam vertical position at normalized `t` (0..1) — ported verbatim from the
 * mockup's `_setupWaveComet`. Two stacked sine waves give the hand-drawn curve.
 */
function seamY(t: number): number {
  return 33 + 13 * Math.sin(t * Math.PI * 3.2) - 8 * Math.sin(t * Math.PI * 6.1 + 1.1);
}

/**
 * WaveComet — the wavy divider at the BOTTOM of the Hero.
 *
 * Renders a sand wedge *below* the seam (transparent above), so the Hero's
 * cream + sprinkles show through down to the seam. On the seam, one brand
 * colour fills at a time: the next colour wipes in left→right (0→100%), covering
 * the previous. Crucially, each colour is clipped to its own side of the moving
 * wipe edge (current = left, committed = right), so only ONE colour is ever
 * painted per pixel — no double-stroked anti-aliasing fringe. When a wipe hits
 * 100% that colour becomes the base and the next wipes in, looping through the
 * triad. Under reduced motion the seam renders as a static blue line.
 *
 * Sits `absolute bottom-0` with `z-[1]` (above the Hero sprinkles, below the
 * Hero content).
 */
export function WaveComet() {
  const reduced = useReducedMotion();
  const leftRectRef = useRef<SVGRectElement>(null);
  const rightRectRef = useRef<SVGRectElement>(null);
  const committedRef = useRef<SVGPathElement>(null);
  const currentRef = useRef<SVGPathElement>(null);

  // Build deterministic path strings once.
  const { line, sandWedge } = useMemo(() => {
    const pts: Array<[number, number]> = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      pts.push([+(t * W).toFixed(1), +seamY(t).toFixed(2)]);
    }
    const line = pts.map((p, i) => (i ? "L" : "M") + p[0] + "," + p[1]).join(" ");
    // Region BELOW the seam, filled with sand (above stays transparent).
    let d = `M-6,${H + 6} L${W + 6},${H + 6} L${W + 6},${pts[N][1]}`;
    for (let i = N; i >= 0; i--) d += ` L${pts[i][0]},${pts[i][1]}`;
    d += ` L-6,${pts[0][1]} Z`;
    return { line, sandWedge: d };
  }, []);

  useEffect(() => {
    if (reduced) return;
    const leftRect = leftRectRef.current;
    const rightRect = rightRectRef.current;
    const committed = committedRef.current;
    const current = currentRef.current;
    if (!leftRect || !rightRect || !committed || !current) return;

    let start: number | null = null;
    let lastCycle = -1;
    let raf = 0;

    const tick = (ts: number) => {
      if (start == null) start = ts;
      const elapsed = ts - start;
      const cycle = Math.floor(elapsed / DRAW);
      const progress = (elapsed % DRAW) / DRAW; // 0..1 across the seam
      const edge = progress * W; // x of the moving wipe boundary

      // Current colour: left of the edge. Committed colour: right of the edge.
      // Each pixel belongs to exactly one colour → no overlapping-stroke AA.
      leftRect.setAttribute("width", String(edge));
      rightRect.setAttribute("x", String(edge));

      // On each new wipe: committed = colour that just finished; current = next.
      if (cycle !== lastCycle) {
        lastCycle = cycle;
        committed.style.stroke = SEAM_COLORS[cycle % SEAM_COLORS.length];
        current.style.stroke = SEAM_COLORS[(cycle + 1) % SEAM_COLORS.length];
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reduced, line]);

  return (
    <div
      className="pointer-events-none absolute bottom-0 left-0 right-0 z-[1] h-[72px]"
      aria-hidden="true"
    >
      <svg
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
      >
        <defs>
          {/* Left of the wipe edge → the incoming colour. */}
          <clipPath id="wave-left">
            <rect ref={leftRectRef} x="0" y="0" width="0" height={H} />
          </clipPath>
          {/* Right of the wipe edge → the colour being covered. */}
          <clipPath id="wave-right">
            <rect ref={rightRectRef} x="0" y="0" width={W} height={H} />
          </clipPath>
        </defs>

        {/* Sand below the seam (transparent above → the hero shows through). */}
        <path d={sandWedge} fill={COLORS.sand} />

        {reduced ? (
          <path
            d={line}
            fill="none"
            stroke={COLORS.blue}
            strokeWidth={4}
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        ) : (
          <>
            {/* Committed colour — visible only right of the wipe edge. */}
            <path
              ref={committedRef}
              d={line}
              fill="none"
              stroke={SEAM_COLORS[0]}
              strokeWidth={4}
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              clipPath="url(#wave-right)"
            />
            {/* Current colour — visible only left of the wipe edge. */}
            <path
              ref={currentRef}
              d={line}
              fill="none"
              stroke={SEAM_COLORS[1]}
              strokeWidth={4}
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              clipPath="url(#wave-left)"
            />
          </>
        )}
      </svg>
    </div>
  );
}
