"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import type { ReactNode } from "react";
import { useReducedMotion } from "@/lib/hooks/useMediaQuery";

export interface ScrollRevealProps {
  children: ReactNode;
  /** Bouncy spring entrance (heading blocks) vs. soft slide (default). */
  bounce?: boolean;
  /** Delay in seconds before the entrance plays. */
  delay?: number;
  className?: string;
}

/**
 * ScrollReveal — fades/slides content in when it scrolls into view (mockup
 * `_setupReveal`, ported to Motion `whileInView`).
 *
 * Renders plain visible markup for SSR + no-JS + reduced-motion users (a mount
 * gate prevents the "hidden until JS" problem), then enhances on the client.
 * Plays once per element.
 */
export function ScrollReveal({
  children,
  bounce = false,
  delay = 0,
  className = "",
}: ScrollRevealProps) {
  const reduced = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  // One-time mount flag so SSR + no-JS render plain visible content (avoids the
  // "hidden until JS" problem). setState-in-effect is the canonical pattern here.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMounted(true), []);

  // No-JS, SSR, first paint, or reduced motion → plain, visible content.
  if (!mounted || reduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial={bounce ? { opacity: 0, y: 34, scale: 0.92 } : { opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={
        bounce
          ? { type: "spring", bounce: 0.4, duration: 0.85, delay }
          : { duration: 0.65, ease: [0.2, 0.9, 0.3, 1], delay }
      }
    >
      {children}
    </motion.div>
  );
}
