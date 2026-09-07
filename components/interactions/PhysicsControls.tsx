"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";

/** Brand accents available for control circles. */
type Accent = "blue" | "red" | "yellow" | "navy";

/** Which inline SVG icon a control draws. */
type IconName = "bomb" | "dials" | "game";

/** One control circle. Actions fire on click; toggles also show a green check. */
interface Control {
  id: string;
  accent: Accent;
  icon: IconName;
  label: string;
  kind: "action" | "toggle";
}

/** Distance (px) each circle starts off the right edge before sliding in. */
const OFFSCREEN = 140;
/** Stagger (s) between circles on entrance. */
const STAGGER = 0.07;
/** Exit animation duration (ms) — keep in sync with `.cc-slide-out-right`. */
const EXIT_MS = 340;
/** How far (px) an enabled toggle slides left to reveal its green check badge. */
const CHECK_SLIDE = 44;

export interface PhysicsControlsProps {
  /** True while physics mode is active (any hero word is loose). Drives the
   *  slide-in / slide-out of the panel. */
  active: boolean;
  /** Gate: only render at all on desktop-pointer + motion-allowed (matches the
   *  toss toys). When false the panel never appears. */
  enabled: boolean;
  /** Whether entrance/exit animations should play (false under reduced motion —
   *  the panel then just appears/disappears with no transform). */
  animate?: boolean;
  /** Game mode: current on-state + toggle handler. */
  gameActive?: boolean;
  onToggleGame?: () => void;
  /** Drop a bomb (falls, then radial blast). */
  onBomb?: () => void;
  /** Gravity/bounce dials: current shown-state + toggle handler. */
  dialsActive?: boolean;
  onToggleDials?: () => void;
}

/**
 * PhysicsControls — a small floating toolbar that pops out from the right edge
 * once the hero enters "physics mode" (a word has been tossed) and retracts off
 * screen when the hero is rebuilt.
 *
 * A vertically-centered, fixed stack of brand-coloured circle buttons that fly
 * in from off the right edge (staggered elastic, right → left) and slide back
 * out on exit. Controls (inline SVG icons): bomb blast, drop-all, and game mode
 * (toggle). Toggles slide left to reveal a green check when on. The gravity +
 * bounciness dials live separately in `PhysicsSliders`.
 *
 * Desktop-pointer + motion only (same gate as the toys).
 */
export function PhysicsControls({
  active,
  enabled,
  animate = true,
  gameActive = false,
  onToggleGame,
  onBomb,
  dialsActive = false,
  onToggleDials,
}: PhysicsControlsProps) {
  // While `active` is true the panel is shown (phase "in"). When `active` flips
  // to false we keep it mounted (`exiting`) just long enough to play the
  // slide-out, then drop it. `phase`/`render` are derived from `active`, so the
  // enter case needs no setState — only the delayed unmount lives in the effect.
  const [exiting, setExiting] = useState(false);
  const exitTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wasActive = useRef(active);

  // Drive the exit lifecycle off the external `active` signal only (NOT `exiting`
  // — otherwise the cleanup would cancel the pending unmount timer on the
  // re-render that `setExiting(true)` triggers, and the panel would never
  // unmount). Sync React to an animation timer; setState fires on an `active`
  // transition, hence the suppressions.
  useEffect(() => {
    if (active) {
      // (Re)activated mid-exit: cancel the pending unmount and cancel the exit.
      if (exitTimer.current) {
        clearTimeout(exitTimer.current);
        exitTimer.current = null;
      }
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setExiting(false);
    } else if (wasActive.current) {
      // Just deactivated: play the exit, then unmount (immediately if no anim).
      setExiting(true);
      if (animate) {
        exitTimer.current = setTimeout(() => setExiting(false), EXIT_MS);
      } else {
        setExiting(false);
      }
    }
    wasActive.current = active;
  }, [active, animate]);

  // Clear any pending timer only on true unmount.
  useEffect(
    () => () => {
      if (exitTimer.current) clearTimeout(exitTimer.current);
    },
    [],
  );

  const render = active || exiting;
  const phase: "in" | "out" = active ? "in" : "out";
  if (!enabled || !render) return null;

  // Build the control set. Actions fire once; toggles reflect on-state + show the
  // green check. Order top→bottom.
  const controls: Array<Control & { on: boolean; onClick?: () => void }> = [
    {
      id: "bomb",
      accent: "red",
      icon: "bomb",
      label: "Drop a bomb",
      kind: "action",
      on: false,
      onClick: onBomb,
    },
    {
      id: "dials",
      accent: "blue",
      icon: "dials",
      label: "Show gravity & bounce",
      kind: "toggle",
      on: dialsActive,
      onClick: onToggleDials,
    },
    {
      id: "game",
      accent: "yellow",
      icon: "game",
      label: "Toggle game mode",
      kind: "toggle",
      on: gameActive,
      onClick: onToggleGame,
    },
  ];

  return (
    <div className="pointer-events-none fixed right-3 top-1/2 z-50 flex -translate-y-1/2 flex-col items-end gap-3 md:right-5">
      {controls.map((c, i) => {
        const anim = animate
          ? phase === "in"
            ? "cc-slide-in-right"
            : "cc-slide-out-right"
          : "";
        // Stagger: circles enter top→bottom, and leave bottom→top so the panel
        // "peels" off the edge in reverse.
        const delay =
          phase === "in" ? i * STAGGER : (controls.length - 1 - i) * (STAGGER * 0.6);
        const isToggle = c.kind === "toggle";
        const on = isToggle && c.on;

        const circleStyle = {
          "--from": `${OFFSCREEN}px`,
          animationDelay: `${delay}s`,
          background: `var(--color-${c.accent})`,
          "--sh": `var(--color-${c.accent}-shadow)`,
          // Enabled toggle: slide the circle left to reveal the check on its right.
          transition: "transform 0.3s cubic-bezier(0.2, 1.5, 0.35, 1)",
          ...(on ? { transform: `translateX(-${CHECK_SLIDE}px)` } : {}),
        } as CSSProperties;

        return (
          // Each control is a right-anchored row: circle + (for an on toggle) a
          // green check badge revealed to its right (radio-style "enabled").
          <div key={c.id} className="relative flex items-center justify-end">
            <button
              type="button"
              aria-label={c.label}
              aria-pressed={isToggle ? on : undefined}
              onClick={c.onClick}
              className={`brick pointer-events-auto flex h-12 w-12 cursor-pointer items-center justify-center rounded-full text-white ${anim}`}
              style={circleStyle}
            >
              <ControlIcon name={c.icon} />
            </button>

            {on && (
              <span
                aria-hidden="true"
                className={`brick pointer-events-none absolute right-0 flex h-9 w-9 items-center justify-center rounded-full text-base font-extrabold leading-none text-white ${animate ? "cc-pop-in" : ""}`}
                style={{
                  background: "var(--color-green)",
                  ["--sh" as string]: "#166b45",
                }}
              >
                ✓
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}

/** Hand-drawn brand-ink icons for the control circles (currentColor = white). */
function ControlIcon({ name }: { name: IconName }) {
  const common = {
    width: 24,
    height: 24,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  switch (name) {
    case "bomb":
      return (
        <svg {...common}>
          {/* round bomb + fuse spark */}
          <circle cx="10.5" cy="14.5" r="6.5" fill="currentColor" stroke="none" />
          <path d="M15 9 l2-2 M17 7 c1-2 3-2 3-4" />
          <path
            d="M20 3 l0.4 0.9 1 0.4 -1 0.4 -0.4 0.9 -0.4 -0.9 -1 -0.4 1 -0.4z"
            fill="currentColor"
            stroke="none"
          />
        </svg>
      );
    case "dials":
      return (
        <svg {...common}>
          {/* two slider tracks with knobs (settings dials) */}
          <path d="M8 4 v16 M16 4 v16" opacity="0.6" />
          <circle cx="8" cy="9" r="2.6" fill="currentColor" stroke="none" />
          <circle cx="16" cy="15" r="2.6" fill="currentColor" stroke="none" />
        </svg>
      );
    case "game":
      return (
        <svg {...common}>
          {/* gamepad */}
          <rect
            x="2.5"
            y="8"
            width="19"
            height="9"
            rx="4.5"
            fill="currentColor"
            stroke="none"
          />
          <path d="M7 11.5 v3 M5.5 13 h3" stroke="var(--color-yellow-shadow)" />
          <circle
            cx="16"
            cy="12"
            r="1.1"
            fill="var(--color-yellow-shadow)"
            stroke="none"
          />
          <circle
            cx="18"
            cy="14"
            r="1.1"
            fill="var(--color-yellow-shadow)"
            stroke="none"
          />
        </svg>
      );
  }
}
