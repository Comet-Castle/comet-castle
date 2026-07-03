"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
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
 * `_setupReveal`), without pulling in Motion.
 *
 * Renders plain visible markup for SSR + no-JS + reduced-motion users (a mount
 * gate prevents the "hidden until JS" problem), then reveals via an
 * IntersectionObserver + CSS transition on the client. Plays once per element.
 */
export function ScrollReveal({
  children,
  bounce = false,
  delay = 0,
  className = "",
}: ScrollRevealProps) {
  const reduced = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  const [shown, setShown] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // One-time mount flag so SSR + no-JS render plain, visible content.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!mounted || reduced) return;
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setShown(true);
            io.disconnect();
            break;
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [mounted, reduced]);

  // No-JS, SSR, first paint, or reduced motion → plain, visible content.
  if (!mounted || reduced) {
    return <div className={className}>{children}</div>;
  }

  const style: CSSProperties = {
    opacity: shown ? 1 : 0,
    transform: shown ? "none" : bounce ? "translateY(34px) scale(0.92)" : "translateY(32px)",
    transition: `opacity 0.6s ease, transform ${
      bounce ? "0.85s cubic-bezier(0.2,1.4,0.4,1)" : "0.65s cubic-bezier(0.2,0.9,0.3,1)"
    }`,
    transitionDelay: `${delay}s`,
  };

  return (
    <div ref={ref} className={className} style={style}>
      {children}
    </div>
  );
}
