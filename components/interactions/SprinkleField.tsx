"use client";

import { useMemo } from "react";
import type { CSSProperties } from "react";
import { COLORS } from "@/lib/constants";
import { useReducedMotion } from "@/lib/hooks/useMediaQuery";

/** Default sprinkle palette (brand triad). Module-level so the dep is stable. */
const DEFAULT_COLORS: readonly string[] = [COLORS.blue, COLORS.red, COLORS.yellow];

/**
 * mulberry32 — tiny deterministic PRNG. Seeded so SSR and client emit identical
 * sprinkle layouts (no hydration mismatch) without post-mount flicker.
 */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Sprinkle {
  left: number;
  top: number;
  w: number;
  h: number;
  rotate: number;
  opacity: number;
  color: string;
  dur: number;
  delay: number;
}

export interface SprinkleFieldProps {
  /** Number of floating pills. */
  count?: number;
  /** Colours to cycle through. */
  colors?: readonly string[];
  /** Seed for deterministic placement (use different seeds per instance). */
  seed?: number;
  className?: string;
}

/**
 * SprinkleField — decorative floating pills in brand colours (mockup
 * `_setupSprinkles`). Purely ambient; `aria-hidden` and `pointer-events-none`.
 * Frozen (static) under reduced motion.
 */
export function SprinkleField({
  count = 30,
  colors = DEFAULT_COLORS,
  seed = 1,
  className = "",
}: SprinkleFieldProps) {
  const reduced = useReducedMotion();

  const sprinkles = useMemo<Sprinkle[]>(() => {
    const rand = mulberry32(seed);
    return Array.from({ length: count }, (_, i) => ({
      left: +(rand() * 100).toFixed(1),
      top: +(rand() * 100).toFixed(1),
      w: 12 + rand() * 16,
      h: 6 + rand() * 3,
      rotate: Math.round(rand() * 180 - 90),
      opacity: +(0.12 + rand() * 0.12).toFixed(3),
      color: colors[i % colors.length],
      dur: +(4 + rand() * 4).toFixed(1),
      delay: +(rand() * 3).toFixed(1),
    }));
  }, [count, colors, seed]);

  return (
    <div
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
      aria-hidden="true"
    >
      {sprinkles.map((s, i) => {
        const outer: CSSProperties = reduced
          ? { position: "absolute", left: `${s.left}%`, top: `${s.top}%` }
          : {
              position: "absolute",
              left: `${s.left}%`,
              top: `${s.top}%`,
              animation: `cc-floaty ${s.dur}s ease-in-out ${s.delay}s infinite`,
            };
        return (
          <span key={i} style={outer}>
            <span
              style={{
                display: "block",
                width: s.w,
                height: s.h,
                borderRadius: 99,
                background: s.color,
                opacity: s.opacity,
                transform: `rotate(${s.rotate}deg)`,
              }}
            />
          </span>
        );
      })}
    </div>
  );
}
