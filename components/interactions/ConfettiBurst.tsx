"use client";

import { useEffect } from "react";
import { CONFETTI_COLORS } from "@/lib/constants";
import { useFinePointer, useReducedMotion } from "@/lib/hooks/useMediaQuery";

/**
 * ConfettiBurst — a global, pointer-only click celebration (mockup
 * `_setupBursts`, ported to canvas-confetti).
 *
 * Fires a small brand-coloured burst from the click coordinates whenever the
 * user clicks an interactive element (`a`, `button`, or `[data-confetti]`).
 * Disabled entirely on touch devices (decision: toys are desktop-pointer-only)
 * and under reduced motion. Renders nothing — it's a behaviour-only component.
 */
export function ConfettiBurst() {
  const reduced = useReducedMotion();
  const fine = useFinePointer();

  useEffect(() => {
    // Toys are desktop-pointer-only; bail on touch + reduced motion.
    if (reduced || !fine) return;

    const onClick = async (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target?.closest("a, button, [data-confetti]")) return;

      // Lazy-load canvas-confetti on the first qualifying click so its chunk
      // isn't part of the initial bundle.
      const { default: confetti } = await import("canvas-confetti");
      confetti({
        particleCount: 9,
        spread: 70,
        startVelocity: 28,
        scalar: 0.8,
        ticks: 90,
        colors: [...CONFETTI_COLORS],
        origin: {
          x: e.clientX / window.innerWidth,
          y: e.clientY / window.innerHeight,
        },
        disableForReducedMotion: true,
      });
    };

    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [reduced, fine]);

  return null;
}
