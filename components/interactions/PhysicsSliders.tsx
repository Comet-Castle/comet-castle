"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { PLAYGROUND } from "@/lib/constants";

/** Exit duration (ms) — keep in sync with `.cc-slide-out-right`. */
const EXIT_MS = 340;

export interface PhysicsSlidersProps {
  /** Show while physics mode is active (drives slide-in / slide-out). */
  active: boolean;
  /** Gate: desktop-pointer + motion only (same as the toys / panel). */
  enabled: boolean;
  /** Whether entrance/exit animations play (false under reduced motion). */
  animate?: boolean;
  /** Set world gravity (Matter units). */
  onGravity: (y: number) => void;
  /** Set word bounciness (restitution). */
  onBouncy: (r: number) => void;
}

/** One labelled vertical slider (a rotated range input in a brick-styled track). */
function VSlider({
  label,
  accent,
  min,
  max,
  step,
  defaultValue,
  onChange,
}: {
  label: string;
  accent: "blue" | "red";
  min: number;
  max: number;
  step: number;
  defaultValue: number;
  onChange: (v: number) => void;
}) {
  const [value, setValue] = useState(defaultValue);
  return (
    <div className="pointer-events-auto flex flex-col items-center gap-2">
      {/* Vertical track: a horizontal range rotated −90°, boxed so it lays out
          as a tall column. */}
      <div className="flex h-32 w-10 items-center justify-center">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          aria-label={label}
          onChange={(e) => {
            const v = parseFloat(e.target.value);
            setValue(v);
            onChange(v);
          }}
          className="cc-vrange h-2 w-32 cursor-pointer"
          style={{ accentColor: `var(--color-${accent})`, transform: "rotate(-90deg)" }}
        />
      </div>
      <span
        aria-hidden="true"
        className="whitespace-nowrap rounded-md px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-white"
        style={{ background: `var(--color-${accent})` }}
      >
        {label}
      </span>
    </div>
  );
}

/**
 * PhysicsSliders — the two independent tuning dials for the physics playground:
 * a **gravity** slider (world gravity, can go negative → words float up) and a
 * **bounciness** slider (word restitution). They live just left of the control
 * panel on the right edge, appear/retract with physics mode, and update the
 * simulation live via the handles from `useTossPhysics`.
 *
 * Desktop-pointer + motion only; decorative controls (kept simple, labelled).
 */
export function PhysicsSliders({
  active,
  enabled,
  animate = true,
  onGravity,
  onBouncy,
}: PhysicsSlidersProps) {
  const [exiting, setExiting] = useState(false);
  const exitTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wasActive = useRef(active);

  // React to `active` flips only (see ScoreCounter/PhysicsControls for why the
  // effect must not depend on its own `exiting` state).
  useEffect(() => {
    if (active) {
      if (exitTimer.current) {
        clearTimeout(exitTimer.current);
        exitTimer.current = null;
      }
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setExiting(false);
    } else if (wasActive.current) {
      setExiting(true);
      if (animate) exitTimer.current = setTimeout(() => setExiting(false), EXIT_MS);
      else setExiting(false);
    }
    wasActive.current = active;
  }, [active, animate]);

  useEffect(
    () => () => {
      if (exitTimer.current) clearTimeout(exitTimer.current);
    },
    [],
  );

  const render = active || exiting;
  if (!enabled || !render) return null;

  const anim = animate ? (active ? "cc-slide-in-right" : "cc-slide-out-right") : "";
  const style = { "--from": "120px" } as CSSProperties;

  return (
    // Anchored to the right edge but offset left far enough to clear the control
    // circle column (circles are ~48px at right-3/right-5), so the expanded dials
    // never overlay the game-mode / bomb buttons.
    <div
      className={`pointer-events-none fixed right-[76px] top-1/2 z-40 flex -translate-y-1/2 items-start gap-4 rounded-2xl bg-white/85 p-4 shadow-[0_8px_0_#e6e1d6] backdrop-blur-sm md:right-[92px] ${anim}`}
      style={style}
    >
      <VSlider
        label="Gravity"
        accent="blue"
        min={PLAYGROUND.gravity.min}
        max={PLAYGROUND.gravity.max}
        step={PLAYGROUND.gravity.step}
        defaultValue={PLAYGROUND.gravity.default}
        onChange={onGravity}
      />
      <VSlider
        label="Bounce"
        accent="red"
        min={PLAYGROUND.bounce.min}
        max={PLAYGROUND.bounce.max}
        step={PLAYGROUND.bounce.step}
        defaultValue={PLAYGROUND.bounce.default}
        onChange={onBouncy}
      />
    </div>
  );
}
