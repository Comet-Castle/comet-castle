"use client";

import { useEffect, useRef, useState } from "react";

/** How long the retract-up exit runs before unmounting (keep in sync with
 *  `.cc-retract-top`). */
const EXIT_MS = 300;

export interface ScoreCounterProps {
  /** True while game mode is on — drives the pill's drop-in / retract. */
  active: boolean;
  /** Gate: desktop-pointer + motion only (same as the toys / controls). */
  enabled: boolean;
  /** Current score to display. */
  score: number;
  /** Monotonic hit count — each increment spawns one floating "+1". */
  scoreHits: number;
  /** Whether entrance/exit + "+1" animations should play (false = reduced motion). */
  animate?: boolean;
}

/** One floating "+1" indicator (unique id so React can key + it self-removes). */
interface Plus {
  id: number;
}

/**
 * ScoreCounter — the game-mode HUD: a fixed top-center arcade pill showing the
 * score, with a stack of floating "+1"s that fade in just below it and drift
 * upward on every point.
 *
 * Mounts / drops in when game mode turns on and retracts off the top edge when
 * it turns off. Each `scoreHits` increment pushes an independent "+1" that fades
 * up and removes itself, so rapid points show a rising column. Decorative +
 * desktop-only, so it's kept out of the tab order and hidden from AT.
 */
export function ScoreCounter({
  active,
  enabled,
  score,
  scoreHits,
  animate = true,
}: ScoreCounterProps) {
  // Keep the pill mounted through its retract animation (like PhysicsControls).
  const [exiting, setExiting] = useState(false);
  const exitTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wasActive = useRef(active);

  // React only to `active` flips (not to our own `exiting` toggle) — otherwise
  // the effect's cleanup would cancel the pending unmount timer on the re-render
  // that `setExiting(true)` triggers, and the counter would never unmount.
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

  // Floating "+1" stack. When `scoreHits` grows (and we're active), push one item
  // per new hit; each removes itself on animation end. Ignored under reduced
  // motion (no float animation) and when inactive.
  const [pluses, setPluses] = useState<Plus[]>([]);
  const lastHits = useRef(scoreHits);
  const nextId = useRef(0);
  useEffect(() => {
    const delta = scoreHits - lastHits.current;
    lastHits.current = scoreHits;
    if (delta <= 0 || !active || !animate) return;
    const added: Plus[] = [];
    for (let i = 0; i < delta; i++) added.push({ id: nextId.current++ });
    setPluses((prev) => [...prev, ...added]);
  }, [scoreHits, active, animate]);

  const removePlus = (id: number) => setPluses((prev) => prev.filter((p) => p.id !== id));

  const render = active || exiting;
  if (!enabled || !render) return null;

  const anim = animate ? (active ? "cc-drop-in-top" : "cc-retract-top") : "";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed left-1/2 top-4 z-50 -translate-x-1/2"
    >
      <div className="relative flex flex-col items-center">
        {/* Score pill (brick-styled, brand navy) — large, arcade HUD scale. */}
        <div
          className={`brick flex items-center gap-3 rounded-full bg-navy px-8 py-4 font-display text-4xl font-extrabold text-white ${anim}`}
          style={{ ["--sh" as string]: "var(--color-navy-shadow)" }}
        >
          <span aria-hidden="true" className="text-yellow text-5xl leading-none">
            ★
          </span>
          <span className="tabular-nums">{score}</span>
        </div>

        {/* Floating "+1"s — big + light-gray, spawned just below the pill, drift up. */}
        <div className="pointer-events-none absolute left-1/2 top-full mt-2 -translate-x-1/2">
          {pluses.map((p) => (
            <span
              key={p.id}
              className="cc-plus-one absolute left-1/2 -translate-x-1/2 font-display text-4xl font-extrabold"
              style={{ color: "#b8b2a4" }}
              onAnimationEnd={() => removePlus(p.id)}
            >
              +1
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
