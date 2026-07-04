"use client";

import { Children, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { useReducedMotion } from "@/lib/hooks/useMediaQuery";
import { ANIM } from "@/lib/constants";

export interface ScrollRevealProps {
  children: ReactNode;
  /** Bouncy spring entrance (heading blocks) vs. soft slide (default). */
  bounce?: boolean;
  /** "Block drop": falls from above and settles (see `.cc-drop-in` in globals.css). */
  drop?: boolean;
  /** Delay in seconds before the entrance plays. */
  delay?: number;
  className?: string;
  /** Passed through to the wrapper element for purely decorative content. */
  ariaHidden?: boolean;
}

/**
 * ScrollReveal — fades/slides content in when it scrolls into view (mockup
 * `_setupReveal`), without pulling in Motion.
 *
 * Renders plain visible markup for SSR + no-JS + reduced-motion users (a mount
 * gate prevents the "hidden until JS" problem), then reveals via an
 * IntersectionObserver + CSS animation on the client. Plays once per element.
 * Content already on-screen at mount (no scrolling needed) reveals immediately
 * instead of waiting on an intersection crossing that might never happen.
 */
export function ScrollReveal({
  children,
  bounce = false,
  drop = false,
  delay = 0,
  className = "",
  ariaHidden,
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

    // Elements already on-screen at mount (e.g. content that starts within
    // the first viewport, right below the hero) may never cross the IO's
    // shrunk bottom margin via a scroll event — reveal them right away
    // instead of waiting on an intersection that might not come. This is
    // safe because the reveal is a CSS *animation* (below), not a
    // *transition*: animations always play from their first keyframe when
    // the class is applied, regardless of whether the browser painted a
    // "before" frame first — unlike transitions, which need one.
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      setShown(true);
      return;
    }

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
    return (
      <div className={className} aria-hidden={ariaHidden}>
        {children}
      </div>
    );
  }

  // Both modes are CSS animations (not transitions): invisible until shown,
  // then play their keyframe once. Animations reliably play from frame 0
  // regardless of prior paint state, which transitions can't guarantee —
  // important for content that's already on-screen at mount.
  const animClass = drop ? "cc-drop-in" : bounce ? "cc-bounce-up" : "cc-fade-up";
  return (
    <div
      ref={ref}
      className={`${className} ${shown ? animClass : ""}`}
      style={{ opacity: shown ? undefined : 0, animationDelay: `${delay}s` }}
      aria-hidden={ariaHidden}
    >
      {children}
    </div>
  );
}

export interface ScrollRevealGroupProps {
  /** Each child is revealed in turn, `ANIM.staggerStep` seconds apart. */
  children: ReactNode;
  /** Bouncy spring entrance vs. soft slide (default) — applies to every child. */
  bounce?: boolean;
  /** "Block drop" entrance (see `ScrollReveal`) — applies to every child. */
  drop?: boolean;
  /** Extra delay (s) before the first child's entrance. */
  startDelay?: number;
  className?: string;
  /** Class applied to each child's own wrapper (not the group container). */
  itemClassName?: string;
}

/**
 * ScrollRevealGroup — like `ScrollReveal`, but staggers each direct child in
 * one after another (nav items, footer columns, form fields) instead of
 * revealing the whole block at once.
 */
export function ScrollRevealGroup({
  children,
  bounce = false,
  drop = false,
  startDelay = 0,
  className = "",
  itemClassName = "",
}: ScrollRevealGroupProps) {
  const items = Children.toArray(children);
  return (
    <div className={className}>
      {items.map((child, i) => (
        <ScrollReveal
          key={i}
          bounce={bounce}
          drop={drop}
          delay={startDelay + i * ANIM.staggerStep}
          className={itemClassName}
        >
          {child}
        </ScrollReveal>
      ))}
    </div>
  );
}
