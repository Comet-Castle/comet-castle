"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/lib/hooks/useMediaQuery";

/** Random delay range (ms) between spins — keeps the timing from feeling mechanical. */
const MIN_INTERVAL = 3000;
const MAX_INTERVAL = 7000;

export interface SparkleProps {
  className?: string;
}

/**
 * Sparkle — the small ✦ accent used next to hint text and section eyebrows.
 *
 * At a random interval it plays a quick ease-out 1080° spin with a slight
 * (10%) scale-up, then returns to rest — a small "attention" beat rather than
 * a constant loop. Disabled under reduced motion (renders a static ✦).
 */
export function Sparkle({ className = "" }: SparkleProps) {
  const reduced = useReducedMotion();
  const [spinning, setSpinning] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Schedule the very first spin on mount; each subsequent spin is scheduled
  // from `onAnimationEnd` below once the previous one finishes. The ref (not
  // effect deps) is what unmount-cleanup clears, so it covers both cases.
  useEffect(() => {
    if (reduced) return;
    const delay = MIN_INTERVAL + Math.random() * (MAX_INTERVAL - MIN_INTERVAL);
    timerRef.current = setTimeout(() => setSpinning(true), delay);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [reduced]);

  const handleAnimationEnd = () => {
    setSpinning(false);
    if (reduced) return;
    const delay = MIN_INTERVAL + Math.random() * (MAX_INTERVAL - MIN_INTERVAL);
    timerRef.current = setTimeout(() => setSpinning(true), delay);
  };

  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-center justify-center ${spinning ? "cc-sparkle-spin" : ""} ${className}`}
      onAnimationEnd={handleAnimationEnd}
    >
      ✦
    </span>
  );
}
