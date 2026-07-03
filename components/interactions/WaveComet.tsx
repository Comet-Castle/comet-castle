"use client";

import { useEffect, useMemo, useRef } from "react";
import { COLORS, TIMING } from "@/lib/constants";
import { useReducedMotion } from "@/lib/hooks/useMediaQuery";

/** SVG canvas width (user units); height is the divider's band. */
const W = 1440;
const H = 72;
/** Number of sample points along the seam. */
const N = 72;

/** Seam colours cycled by the "comet" as it redraws (brand triad). */
const SEAM_COLORS = [COLORS.red, COLORS.blue, COLORS.yellow];

/**
 * Seam vertical position at normalized `t` (0..1) — ported verbatim from the
 * mockup's `_setupWaveComet`. Two stacked sine waves give the hand-drawn curve.
 */
function seamY(t: number): number {
  return 33 + 13 * Math.sin(t * Math.PI * 3.2) - 8 * Math.sin(t * Math.PI * 6.1 + 1.1);
}

/**
 * WaveComet — the wavy section divider with an animated "comet" that redraws
 * the seam and cycles its colour every draw+hold cycle.
 *
 * Two stacked paths swap roles: `base` holds the colour that just finished;
 * `edge` is the leading layer whose `stroke-dashoffset` animates from full → 0
 * to "draw" the line. Under reduced motion the seam renders statically, fully
 * drawn, in a single colour (no animation).
 */
export function WaveComet() {
  const reduced = useReducedMotion();
  const edgeRef = useRef<SVGPathElement>(null);
  const baseRef = useRef<SVGPathElement>(null);

  // Build deterministic path strings once.
  const { line, fill } = useMemo(() => {
    const pts: Array<[number, number]> = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      pts.push([+(t * W).toFixed(1), +seamY(t).toFixed(2)]);
    }
    const line = pts.map((p, i) => (i ? "L" : "M") + p[0] + "," + p[1]).join(" ");
    // Fill the region ABOVE the seam so the divider shows the upper section's
    // colour (cream) with a wavy lower edge.
    let fill = `M-6,-6 L${W + 6},-6 L${W + 6},${pts[N][1]}`;
    for (let i = N; i >= 0; i--) fill += ` L${pts[i][0]},${pts[i][1]}`;
    fill += " Z";
    return { line, fill };
  }, []);

  useEffect(() => {
    if (reduced) return;
    const edge = edgeRef.current;
    if (!edge) return;
    const base = baseRef.current;

    // getTotalLength is in user units, matching stroke-dasharray (also user
    // units), so the math holds regardless of the visual scaling from
    // preserveAspectRatio="none".
    const L = edge.getTotalLength();
    edge.style.strokeDasharray = `${L}`;
    edge.style.strokeDashoffset = `${L}`;

    const { waveDraw: draw, waveHold: hold } = TIMING;
    const cycle = draw + hold;
    let colorIndex = -1;
    let start: number | null = null;
    let raf = 0;

    const tick = (ts: number) => {
      if (start == null) start = ts;
      const idx = Math.floor((ts - start) / cycle);
      // On cycle rollover: commit the finished colour to `base`, lead with next.
      if (idx !== colorIndex) {
        colorIndex = idx;
        if (base) base.style.stroke = SEAM_COLORS[idx % SEAM_COLORS.length];
        edge.style.stroke = SEAM_COLORS[(idx + 1) % SEAM_COLORS.length];
      }
      const elapsed = (ts - start) % cycle;
      edge.style.strokeDashoffset = elapsed < draw ? `${L * (1 - elapsed / draw)}` : "0";
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reduced, line]);

  return (
    <div className="pointer-events-none relative h-[72px]" aria-hidden="true">
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        {/* Cream fill above the seam (blends into the section above). */}
        <path d={fill} fill={COLORS.cream} />

        {/* Committed colour layer (skipped under reduced motion). */}
        {!reduced && (
          <path
            ref={baseRef}
            d={line}
            fill="none"
            stroke={SEAM_COLORS[0]}
            strokeWidth={4}
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        )}

        {/* Leading/drawing layer. */}
        <path
          ref={edgeRef}
          d={line}
          fill="none"
          stroke={reduced ? COLORS.blue : SEAM_COLORS[1]}
          strokeWidth={4}
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </div>
  );
}
