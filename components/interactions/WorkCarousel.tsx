"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, useAnimationControls } from "motion/react";
import { projects, type ProjectAccent } from "@/lib/content";
import { BrowserFrame } from "@/components/ui/BrowserFrame";
import { COLORS, TIMING } from "@/lib/constants";
import { useReducedMotion } from "@/lib/hooks/useMediaQuery";

/** Accent → solid colour (drives the splash wall + active dot). */
const ACCENT_HEX: Record<ProjectAccent, string> = {
  blue: COLORS.blue,
  red: COLORS.red,
  yellow: COLORS.yellow,
};

/** Accent → diagonal-stripe "placeholder screenshot" background. */
const ACCENT_BG: Record<ProjectAccent, string> = {
  blue: "bg-[repeating-linear-gradient(45deg,#e7edf5_0_15px,#f2f6fa_15px_30px)]",
  red: "bg-[repeating-linear-gradient(45deg,#f5e8ec_0_15px,#faf2f4_15px_30px)]",
  yellow: "bg-[repeating-linear-gradient(45deg,#f6efdc_0_15px,#fbf6ea_15px_30px)]",
};

/** Accent → faded mono label colour. */
const ACCENT_INK: Record<ProjectAccent, string> = {
  blue: "text-[#a9b6c6]",
  red: "text-[#d3a9b6]",
  yellow: "text-[#c9b078]",
};

/** Accent → tech-badge fill. */
const ACCENT_BADGE: Record<ProjectAccent, string> = {
  blue: "bg-blue text-white",
  red: "bg-red text-white",
  yellow: "bg-yellow text-navy",
};

/** Traffic-light colour trios cycled per slide. */
const DOT_TRIOS: readonly (readonly string[])[] = [
  [COLORS.red, COLORS.yellow, COLORS.blue],
  [COLORS.yellow, COLORS.blue, COLORS.red],
  [COLORS.blue, COLORS.red, COLORS.yellow],
];

/** Shared easing for the splash sweep (from the mockup). */
const EASE: [number, number, number, number] = [0.55, 0.02, 0.4, 1];

/** Arrow-button class — a circular white "brick" (hard shadow + press).
 *  Centered via -mt (half height) so hover/active translate is pure offset. */
const arrowClass =
  "absolute top-1/2 z-30 -mt-[23px] flex h-[46px] w-[46px] items-center justify-center rounded-full bg-white font-display text-[22px] font-bold text-navy shadow-[0_5px_0_#e6e1d6] transition-transform duration-150 hover:-translate-y-[1px] active:translate-y-[5px] active:shadow-[0_0_0_#e6e1d6]";

/**
 * WorkCarousel — the portfolio showcase.
 *
 * One browser mockup whose body swaps between project "screens" via a coloured
 * "splash wall" that sweeps across to cover the swap, then peels away. The URL
 * pill types the new address; traffic lights cycle colour; the caption drops in
 * last. Auto-advances (paused on hover/interaction), with prev/next bricks,
 * pagination dots, and touch swipe.
 *
 * SSR/no-JS renders slide 0 statically. Under reduced motion the splash is
 * skipped (instant swap) and auto-advance is disabled.
 */
export function WorkCarousel() {
  const reduced = useReducedMotion();
  const n = projects.length;

  const [index, setIndex] = useState(0);
  const [typed, setTyped] = useState(projects[0].url);
  const [busy, setBusy] = useState(false);
  const [paused, setPaused] = useState(false);

  /** Guards against overlapping transitions (state is async; ref is synchronous). */
  const busyRef = useRef(false);
  const touchStartX = useRef<number | null>( null);
  /** Tracks the URL-typing interval so rapid transitions don't overlap. */
  const typeUrlTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const wall = useAnimationControls();

  /** Type out a URL char-by-char for the address pill (instant when reduced).
   *  Clears any in-flight typing first so rapid transitions don't stack. */
  const typeUrl = useCallback(
    (text: string) => {
      if (typeUrlTimer.current) {
        clearInterval(typeUrlTimer.current);
        typeUrlTimer.current = null;
      }
      if (reduced) {
        setTyped(text);
        return;
      }
      setTyped("");
      let i = 0;
      const id = setInterval(() => {
        i += 1;
        setTyped(text.slice(0, i));
        if (i >= text.length) {
          clearInterval(id);
          typeUrlTimer.current = null;
        }
      }, 30);
      typeUrlTimer.current = id;
    },
    [reduced],
  );

  // Clear any in-flight typing interval on unmount.
  useEffect(
    () => () => {
      if (typeUrlTimer.current) clearInterval(typeUrlTimer.current);
    },
    [],
  );

  /** Advance to slide `to` (wraps). Plays the splash sweep unless reduced. */
  const go = useCallback(
    async (to: number) => {
      if (busyRef.current) return;
      const next = (((to % n) + n) % n);
      if (next === index) return;

      busyRef.current = true;
      setBusy(true);
      const accent = ACCENT_HEX[projects[next].accent];

      if (!reduced) {
        // Reset wall to the left with the new colour, sweep to cover…
        wall.set({ x: "-125%", backgroundColor: accent });
        await wall.start({ x: "0%", transition: { duration: 0.44, ease: EASE } });
        // …swap the slide while covered…
        setIndex(next);
        // …then peel the wall away to the right.
        await wall.start({ x: "125%", transition: { duration: 0.47, ease: EASE } });
      } else {
        setIndex(next);
      }

      typeUrl(projects[next].url);
      busyRef.current = false;
      setBusy(false);
    },
    [index, n, reduced, wall, typeUrl],
  );

  // Auto-advance: a self-resetting timeout, paused while transitioning/hovering
  // or under reduced motion.
  useEffect(() => {
    if (reduced || paused || busy) return;
    const id = setTimeout(() => void go(index + 1), TIMING.carouselAuto);
    return () => clearTimeout(id);
  }, [index, busy, paused, reduced, go]);

  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current == null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(dx) > 40) void go(index + (dx < 0 ? 1 : -1));
    touchStartX.current = null;
  };

  const current = projects[index];

  return (
    <div
      className="relative"
      role="region"
      aria-label="Selected work"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      {/* Screen-reader announcement of the current slide. */}
      <p className="sr-only" aria-live="polite">
        Now showing project {index + 1} of {n}: {current.name} ({current.tech})
      </p>
      <div className="relative">
        <BrowserFrame url={typed} dotColors={DOT_TRIOS[index % DOT_TRIOS.length]}>
          <div className="relative h-[300px] sm:h-[380px] md:h-[400px]">
            {/* Slide layers (only the current is visible; swap happens under the wall). */}
            {projects.map((p, i) => (
              <div
                key={p.id}
                aria-hidden={i !== index}
                className={`absolute inset-0 flex items-center justify-center transition-opacity duration-300 ${ACCENT_BG[p.accent]}`}
                style={{ opacity: i === index ? 1 : 0 }}
              >
                {p.image ? (
                  <Image
                    src={p.image}
                    alt={`${p.name} website preview`}
                    fill
                    sizes="(min-width: 768px) 900px, 100vw"
                    className="object-cover object-top"
                  />
                ) : (
                  <span aria-hidden="true" className={`font-mono text-[13px] font-semibold ${ACCENT_INK[p.accent]}`}>
                    ◇ {p.name.toLowerCase()}
                  </span>
                )}
              </div>
            ))}

            {/* Splash wall — sweeps across to mask the slide swap. */}
            {!reduced && (
              <motion.div
                animate={wall}
                initial={{ x: "-125%", backgroundColor: ACCENT_HEX[current.accent] }}
                className="pointer-events-none absolute inset-0 z-10"
              />
            )}

            {/* Caption — remounts per slide so it drops in fresh each time. */}
            <motion.div
              key={index}
              initial={reduced ? false : { y: -48, scale: 0.6, opacity: 0, rotate: -7 }}
              animate={{ y: 0, scale: 1, opacity: 1, rotate: 0 }}
              transition={{
                duration: 0.6,
                delay: reduced ? 0 : 0.35,
                ease: [0.2, 1.6, 0.4, 1],
              }}
              className="absolute bottom-4 left-4 z-20 flex items-center gap-3 rounded-[14px] bg-white px-4 py-2 shadow-[0_6px_18px_rgba(0,0,0,0.14)]"
            >
              <span className="font-display text-lg font-extrabold text-navy">
                {current.name}
              </span>
              <span
                className={`rounded-lg px-2.5 py-1 font-body text-[11px] font-bold ${ACCENT_BADGE[current.accent]}`}
              >
                {current.tech}
              </span>
            </motion.div>
          </div>
        </BrowserFrame>

        {/* Prev / next arrows (circular brick buttons). */}
        <button
          type="button"
          aria-label="Previous project"
          onClick={() => void go(index - 1)}
          className={`${arrowClass} left-[-6px] md:left-[-12px]`}
        >
          ‹
        </button>
        <button
          type="button"
          aria-label="Next project"
          onClick={() => void go(index + 1)}
          className={`${arrowClass} right-[-6px] md:right-[-12px]`}
        >
          ›
        </button>
      </div>

      {/* Pagination dots. */}
      <div className="mt-6 flex justify-center gap-2.5">
        {projects.map((p, i) => (
          <button
            key={p.id}
            type="button"
            aria-label={`Show ${p.name}`}
            aria-current={i === index}
            onClick={() => void go(i)}
            className="h-2.5 rounded-full transition-all"
            style={{
              width: i === index ? 26 : 10,
              background: i === index ? COLORS.blue : "#d4cdbe",
            }}
          />
        ))}
      </div>
    </div>
  );
}
