"use client";

import { useEffect, useRef } from "react";
import type confetti from "canvas-confetti";
import { CONFETTI_COLORS } from "@/lib/constants";
import type { BombState } from "@/lib/hooks/useTossPhysics";

export interface BombDropProps {
  /** Live bomb state from `useTossPhysics` (null = no bomb). The physics engine
   *  owns the fall; this just mirrors the body's position to the SVG + fires the
   *  flash/confetti on detonation. */
  bomb: BombState | null;
  /** Gate: desktop-pointer + motion only. */
  enabled: boolean;
}

/**
 * BombDrop — renders the bomb prop that the physics hook drops. While the bomb
 * `phase` is "falling" it draws the SVG bomb at the body's live position (it
 * falls + tumbles under real gravity to the bottom of the screen). On "boom" it
 * swaps to a radial flash and fires a confetti burst at the blast point.
 *
 * Decorative (`aria-hidden`), desktop-pointer + motion only.
 */
export function BombDrop({ bomb, enabled }: BombDropProps) {
  const confettiRef = useRef<Promise<ReturnType<typeof confetti.create>> | null>(null);
  const lastBoom = useRef<string | null>(null);

  // Preload a dedicated confetti canvas (mirrors ConfettiBurst's setup).
  useEffect(() => {
    if (!enabled) return;
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    Object.assign(canvas.style, {
      position: "fixed",
      left: "0",
      top: "0",
      pointerEvents: "none",
      zIndex: "2147483646",
    });
    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(document.documentElement.clientWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
      canvas.style.width = `${document.documentElement.clientWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
    };
    size();
    document.body.appendChild(canvas);
    confettiRef.current = import("canvas-confetti").then((m) =>
      m.default.create(canvas, { resize: false, useWorker: false }),
    );
    window.addEventListener("resize", size);
    return () => {
      window.removeEventListener("resize", size);
      void confettiRef.current?.then((f) => f.reset());
      canvas.remove();
    };
  }, [enabled]);

  // Fire confetti once when a detonation ("boom") appears.
  useEffect(() => {
    if (!bomb || bomb.phase !== "boom") return;
    const key = `${Math.round(bomb.x)},${Math.round(bomb.y)}`;
    if (lastBoom.current === key) return;
    lastBoom.current = key;
    void confettiRef.current?.then((fire) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      fire?.({
        particleCount: 60,
        spread: 360,
        startVelocity: 42 * dpr,
        scalar: 1.1 * dpr,
        ticks: 120,
        colors: [...CONFETTI_COLORS],
        origin: {
          x: bomb.x / document.documentElement.clientWidth,
          y: bomb.y / window.innerHeight,
        },
      });
    });
  }, [bomb]);

  if (!enabled || !bomb) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[60]">
      {bomb.phase === "falling" ? (
        // `pointer-events-auto` + grab cursor so the bomb reads as grabbable; the
        // actual drag is handled in useTossPhysics (document-level hit-test).
        <div
          className="pointer-events-auto absolute cursor-grab touch-none select-none active:cursor-grabbing"
          style={{
            left: bomb.x,
            top: bomb.y,
            transform: `translate(-50%, -50%) rotate(${bomb.angle}deg)`,
          }}
        >
          <BombSvg />
        </div>
      ) : (
        // Detonation flash at the blast point.
        <div
          className="cc-blast absolute h-44 w-44 rounded-full"
          style={{
            left: bomb.x,
            top: bomb.y,
            background:
              "radial-gradient(circle, rgba(253,185,19,0.95) 0%, rgba(216,13,70,0.6) 45%, rgba(216,13,70,0) 70%)",
          }}
        />
      )}
    </div>
  );
}

/** The bomb glyph — a round bomb with a fuse spark, brand-inked. Centered on 0,0. */
function BombSvg() {
  return (
    <svg
      width="64"
      height="72"
      viewBox="-32 -36 64 72"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* fuse */}
      <path
        d="M12 -14 C 16 -24, 26 -24, 26 -30"
        stroke="#6a6459"
        strokeWidth="3.5"
        strokeLinecap="round"
        fill="none"
      />
      {/* spark */}
      <circle cx="26" cy="-30" r="8" fill="#FDB913" opacity="0.35" />
      <circle cx="26" cy="-30" r="4.5" fill="#FDB913" />
      {/* body */}
      <circle cx="0" cy="4" r="26" fill="#142A52" stroke="#0c1830" strokeWidth="3" />
      {/* cap */}
      <rect
        x="6"
        y="-20"
        width="12"
        height="10"
        rx="2.5"
        transform="rotate(32 12 -15)"
        fill="#0c1830"
      />
      {/* highlight */}
      <circle cx="-8" cy="-4" r="7" fill="#fff" opacity="0.16" />
    </svg>
  );
}
