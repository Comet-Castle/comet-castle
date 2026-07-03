"use client";

import type { ReactNode } from "react";
import { useFinePointer, useReducedMotion } from "@/lib/hooks/useMediaQuery";

/**
 * DesktopOnly — renders children only on fine-pointer devices with motion
 * allowed. Returns nothing during SSR/first paint (so it's hydration-safe) and
 * on touch / reduced-motion. Used to gate the "drag me" cue and similar
 * desktop-only invitations (decision: hide interaction cues on touch).
 */
export function DesktopOnly({ children }: { children: ReactNode }) {
  const fine = useFinePointer();
  const reduced = useReducedMotion();
  const enabled = fine && !reduced;
  if (!enabled) return null;
  return <>{children}</>;
}
