"use client";

import { useEffect, useRef } from "react";
import type confetti from "canvas-confetti";
import { CONFETTI_COLORS } from "@/lib/constants";
import { useReducedMotion } from "@/lib/hooks/useMediaQuery";

/**
 * ConfettiBurst — a global, pointer-only click celebration (mockup
 * `_setupBursts`, ported to canvas-confetti).
 *
 * Fires a small brand-coloured burst from the pointer coordinates whenever the
 * user presses a Comet Castle brick button/link (`[data-confetti]`). Disabled
 * under reduced motion. Renders nothing — it's a behaviour-only component.
 */
export function ConfettiBurst() {
  const reduced = useReducedMotion();
  const confettiRef = useRef<Promise<ReturnType<typeof confetti.create>> | null>(null);

  useEffect(() => {
    if (reduced) return;

    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    Object.assign(canvas.style, {
      position: "fixed",
      inset: "0",
      width: "100vw",
      height: "100vh",
      pointerEvents: "none",
      zIndex: "2147483647",
    });
    document.body.appendChild(canvas);

    // Preload after hydration so the first pointer action does not lose the
    // visible burst to dynamic-import latency. Keep workers off: the site's CSP
    // does not allow blob workers, and this tiny burst does not need one.
    confettiRef.current = import("canvas-confetti").then((m) =>
      m.default.create(canvas, {
        disableForReducedMotion: true,
        resize: true,
        useWorker: false,
      }),
    );

    const isTrigger = (target: EventTarget | null) =>
      target instanceof Element && Boolean(target.closest("[data-confetti]"));

    const fireAt = async (clientX: number, clientY: number) => {
      const fire = await confettiRef.current;
      fire?.({
        particleCount: 28,
        spread: 78,
        startVelocity: 36,
        scalar: 0.9,
        ticks: 100,
        colors: [...CONFETTI_COLORS],
        origin: {
          x: clientX / window.innerWidth,
          y: clientY / window.innerHeight,
        },
        disableForReducedMotion: true,
      });
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 || !isTrigger(e.target)) return;
      void fireAt(e.clientX, e.clientY);
    };

    document.addEventListener("pointerdown", onPointerDown, { capture: true });
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, { capture: true });
      void confettiRef.current?.then((fire) => fire.reset());
      canvas.remove();
    };
  }, [reduced]);

  return null;
}
