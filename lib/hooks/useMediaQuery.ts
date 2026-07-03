"use client";

import { useEffect, useState } from "react";

/**
 * useMediaQuery — reactive boolean for a CSS media query.
 *
 * Returns `false` during SSR and the first client render, then updates. Using
 * it inside effects is always hydration-safe. Components that change MARKUP
 * based on it must additionally gate on a "mounted" flag to avoid mismatch.
 */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const update = () => setMatches(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [query]);
  return matches;
}

/** True when the user prefers reduced motion. */
export const useReducedMotion = (): boolean =>
  useMediaQuery("(prefers-reduced-motion: reduce)");

/** True for fine pointers (mouse/trackpad) — gates "desktop" toys. */
export const useFinePointer = (): boolean => useMediaQuery("(pointer: fine)");
