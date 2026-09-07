"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { motion, useAnimationControls } from "motion/react";
import { projects, type ProjectAccent } from "@/lib/content";
import { BrowserFrame } from "@/components/ui/BrowserFrame";
import { ScreenshotBadge } from "@/components/ui/ScreenshotBadge";
import { COLORS, TIMING } from "@/lib/constants";
import { useReducedMotion } from "@/lib/hooks/useMediaQuery";

/** Shadow var for the arrows/dots — pairs with the cream brick face used site-wide. */
const brickStyle = { "--sh": "var(--color-cream-shadow)" } as CSSProperties;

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

/** Shared easing for the splash sweep (from the mockup). */
const EASE: [number, number, number, number] = [0.55, 0.02, 0.4, 1];

/** Arrow-button class — a circular white "brick" using the shared `.brick.sm`
 *  press behaviour. Centered via -mt (half height) so the translate is pure offset. */
const arrowClass =
  "brick sm absolute top-1/2 z-30 -mt-[23px] flex h-[46px] w-[46px] items-center justify-center rounded-full bg-white font-display text-[22px] font-bold text-navy";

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

  // The browser-frame chrome "builds itself" once, the first time the
  // carousel scrolls into view: traffic lights, then the URL bar, then the
  // caption, then the screenshot badge. Later slide changes keep their own
  // (shorter) per-slide caption timing instead of replaying the full build.
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [built, setBuilt] = useState(false);
  useEffect(() => {
    if (reduced) return;
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setBuilt(true);
            io.disconnect();
            break;
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduced]);
  const buildIn = built && !reduced;
  // True only for the very first caption paint (the initial reveal, before
  // any slide change) — later `go()` transitions use their own shorter delay.
  const [hasChangedSlide, setHasChangedSlide] = useState(false);

  /** Guards against overlapping transitions (state is async; ref is synchronous). */
  const busyRef = useRef(false);
  const previewRef = useRef<HTMLDivElement | null>(null);
  const touchStartX = useRef<number | null>(null);
  /** Mirrors the URL text so delete/type animations don't read stale state. */
  const typedRef = useRef(projects[0].url);
  /** Tracks the URL typing/deleting timeout so rapid transitions don't overlap. */
  const typeUrlTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wall = useAnimationControls();
  const current = projects[index];
  const [demoDurationMs, setDemoDurationMs] = useState<number>(TIMING.carouselAuto);

  const setTypedValue = useCallback((value: string) => {
    typedRef.current = value;
    setTyped(value);
  }, []);

  const clearTypeUrlTimer = useCallback(() => {
    if (typeUrlTimer.current) {
      clearTimeout(typeUrlTimer.current);
      typeUrlTimer.current = null;
    }
  }, []);

  /** Delete the current URL from the address pill, one character at a time. */
  const deleteUrl = useCallback(
    () =>
      new Promise<void>((resolve) => {
        clearTypeUrlTimer();
        if (reduced) {
          setTypedValue("");
          resolve();
          return;
        }

        const text = typedRef.current;
        let i = text.length;
        const tick = () => {
          i -= 1;
          setTypedValue(text.slice(0, Math.max(0, i)));
          if (i <= 0) {
            typeUrlTimer.current = null;
            resolve();
            return;
          }
          typeUrlTimer.current = setTimeout(tick, 22);
        };
        tick();
      }),
    [clearTypeUrlTimer, reduced, setTypedValue],
  );

  /** Type a URL into the address pill, one character at a time. */
  const typeUrl = useCallback(
    (text: string) =>
      new Promise<void>((resolve) => {
        clearTypeUrlTimer();
        if (reduced) {
          setTypedValue(text);
          resolve();
          return;
        }

        setTypedValue("");
        let i = 0;
        const tick = () => {
          i += 1;
          setTypedValue(text.slice(0, i));
          if (i >= text.length) {
            typeUrlTimer.current = null;
            resolve();
            return;
          }
          typeUrlTimer.current = setTimeout(tick, 30);
        };
        tick();
      }),
    [clearTypeUrlTimer, reduced, setTypedValue],
  );

  // Clear any in-flight typing/deleting timeout on unmount.
  useEffect(() => () => clearTypeUrlTimer(), [clearTypeUrlTimer]);

  /** Advance to slide `to` (wraps). Plays the splash sweep unless reduced. */
  const go = useCallback(
    async (to: number) => {
      if (busyRef.current) return;
      const next = ((to % n) + n) % n;
      if (next === index) return;

      setHasChangedSlide(true);
      busyRef.current = true;
      setBusy(true);
      const accent = ACCENT_HEX[projects[next].accent];

      if (!reduced) {
        // Reset wall to the left with the new colour, sweep to cover while the
        // URL clears at the same time — no dead pause before the wipe starts.
        wall.set({ x: "-125%", color: accent });
        await Promise.all([
          wall.start({ x: "-14%", transition: { duration: 0.44, ease: EASE } }),
          deleteUrl(),
        ]);
        // …swap the slide while covered…
        setIndex(next);
        // …then peel the wall away to the right.
        await wall.start({ x: "105%", transition: { duration: 0.47, ease: EASE } });
        await typeUrl(projects[next].url);
      } else {
        setIndex(next);
        await typeUrl(projects[next].url);
      }

      busyRef.current = false;
      setBusy(false);
    },
    [deleteUrl, index, n, reduced, wall, typeUrl],
  );

  // Match each screenshot's dwell time to how far it has to pan. A tall page
  // gets a longer timeout; a short page keeps the minimum timing.
  useEffect(() => {
    if (reduced || !current.image) return;

    let cancelled = false;
    const img = new window.Image();

    const updateDuration = () => {
      const frame = previewRef.current;
      if (!frame || !img.naturalWidth || !img.naturalHeight || cancelled) return;

      // `background-size: cover` scales by whichever axis fills the frame. The
      // pan distance is the scaled screenshot height minus the visible frame.
      const scale = Math.max(
        frame.clientWidth / img.naturalWidth,
        frame.clientHeight / img.naturalHeight,
      );
      const scaledHeight = img.naturalHeight * scale;
      const panDistance = Math.max(0, scaledHeight - frame.clientHeight);
      const duration = Math.max(
        TIMING.workDemoMinDuration,
        (panDistance / TIMING.workDemoScrollPxPerSecond) * 1000,
      );

      setDemoDurationMs(Math.round(duration));
    };

    img.onload = updateDuration;
    img.src = current.image;
    window.addEventListener("resize", updateDuration);

    return () => {
      cancelled = true;
      window.removeEventListener("resize", updateDuration);
    };
  }, [current.image, reduced]);

  // Auto-advance: a self-resetting timeout, paused while transitioning/hovering
  // or under reduced motion. The timeout matches the calculated demo-pan length.
  useEffect(() => {
    if (reduced || paused || busy) return;
    const delay = current.image ? demoDurationMs : TIMING.carouselAuto;
    const id = setTimeout(() => void go(index + 1), delay);
    return () => clearTimeout(id);
  }, [index, busy, paused, reduced, go, demoDurationMs, current.image]);

  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current == null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(dx) > 40) void go(index + (dx < 0 ? 1 : -1));
    touchStartX.current = null;
  };

  // On the very first reveal, the caption waits for the chrome (traffic
  // lights + URL bar) to finish building; after that, slide changes keep the
  // shorter delay that's part of the splash-transition choreography.
  const captionDelay = reduced ? 0 : !hasChangedSlide && buildIn ? 0.5 : 0.35;

  return (
    <div
      ref={rootRef}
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
        <BrowserFrame
          url={typed}
          urlHref={`https://${current.url}`}
          buildIn={buildIn}
          buildDelay={0}
        >
          <div ref={previewRef} className="relative h-[300px] sm:h-[380px] md:h-[400px]">
            {/* Current slide only; remounting per project restarts the demo pan at the top. */}
            <div
              key={current.id}
              className={`absolute inset-0 flex items-center justify-center ${ACCENT_BG[current.accent]}`}
            >
              {current.image ? (
                <a
                  href={`https://${current.url}`}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Open ${current.name} website in a new tab`}
                  className={`cc-eye-cursor absolute inset-0 bg-cover bg-top bg-no-repeat ${reduced ? "" : "cc-demo-pan"}`}
                  style={{
                    backgroundImage: `url(${current.image})`,
                    animationDuration: `${demoDurationMs}ms`,
                  }}
                />
              ) : (
                <span
                  aria-hidden="true"
                  className={`font-mono text-[13px] font-semibold ${ACCENT_INK[current.accent]}`}
                >
                  ◇ {current.name.toLowerCase()}
                </span>
              )}
            </div>

            {/* Splash wall — a curvy paint wipe that masks the slide swap. */}
            {!reduced && (
              <motion.svg
                animate={wall}
                initial={{ x: "-125%", color: ACCENT_HEX[current.accent] }}
                viewBox="0 0 140 100"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-y-0 left-0 z-10 h-full w-[145%]"
                aria-hidden="true"
              >
                <path
                  d="M10 0 C-8 12 24 26 7 43 C-10 60 22 75 8 100 H118 C138 86 104 72 123 55 C142 38 108 16 126 0 Z"
                  fill="currentColor"
                />
              </motion.svg>
            )}

            {/* Caption — remounts per slide so it drops in fresh each time. */}
            <motion.div
              key={index}
              initial={reduced ? false : { y: -48, scale: 0.6, opacity: 0, rotate: -7 }}
              animate={{ y: 0, scale: 1, opacity: 1, rotate: 0 }}
              transition={{
                duration: 0.6,
                delay: captionDelay,
                ease: [0.2, 1.6, 0.4, 1],
              }}
              className="absolute bottom-4 left-4 z-20 max-w-[calc(100%-12rem)] sm:max-w-none"
            >
              <a
                href={`https://${current.url}`}
                target="_blank"
                rel="noreferrer"
                aria-label={`Open ${current.name} website in a new tab`}
                className="flex cursor-pointer items-center gap-3 rounded-[14px] bg-white px-4 py-2 shadow-[0_6px_18px_rgba(0,0,0,0.14)] transition-transform hover:-translate-y-0.5"
              >
                <span className="font-display text-lg font-extrabold text-navy">
                  {current.name}
                </span>
                <span
                  className={`rounded-lg px-2.5 py-1 font-body text-[11px] font-bold ${ACCENT_BADGE[current.accent]}`}
                >
                  {current.tech}
                </span>
              </a>
            </motion.div>
          </div>
        </BrowserFrame>

        {current.image && (
          <ScreenshotBadge
            projectName={current.name}
            href={`https://${current.url}`}
            buildIn={buildIn && !hasChangedSlide}
            buildDelay={0.85}
          />
        )}

        {/* Prev / next arrows (circular brick buttons). */}
        <button
          type="button"
          aria-label="Previous project"
          onClick={() => void go(index - 1)}
          className={`${arrowClass} left-[-6px] cursor-pointer md:left-[-12px]`}
          style={brickStyle}
          data-confetti
        >
          ‹
        </button>
        <button
          type="button"
          aria-label="Next project"
          onClick={() => void go(index + 1)}
          className={`${arrowClass} right-[-6px] cursor-pointer md:right-[-12px]`}
          style={brickStyle}
          data-confetti
        >
          ›
        </button>
      </div>

      {/* Pagination dots. The active dot remounts (via the `key`) whenever it
          becomes active, replaying its pop-in each time the slide changes. */}
      <div className="mt-6 flex justify-center gap-2.5">
        {projects.map((p, i) => (
          <button
            key={i === index ? `${p.id}-active-${index}` : p.id}
            type="button"
            aria-label={`Show ${p.name}`}
            aria-current={i === index}
            onClick={() => void go(i)}
            className={`dot-brick h-2.5 cursor-pointer rounded-full transition-[width,transform,box-shadow] duration-150 ${
              i === index && !reduced ? "cc-pop-in" : ""
            }`}
            style={
              {
                width: i === index ? 26 : 10,
                background: i === index ? COLORS.blue : "#d4cdbe",
                "--sh": i === index ? "var(--color-blue-shadow)" : "#b8b0a0",
              } as CSSProperties
            }
          />
        ))}
      </div>
    </div>
  );
}
