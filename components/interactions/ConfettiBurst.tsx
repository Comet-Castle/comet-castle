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
      left: "0",
      top: "0",
      pointerEvents: "none",
      zIndex: "2147483647",
    });
    document.body.appendChild(canvas);

    const pixelRatio = () => Math.min(window.devicePixelRatio || 1, 2);
    const resizeCanvas = () => {
      const width = document.documentElement.clientWidth;
      const height = window.innerHeight;
      const dpr = pixelRatio();
      // Size the backing canvas in device pixels, but keep the CSS box in CSS
      // pixels. This avoids fuzzy/stretched confetti on high-DPR mobile screens.
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };
    resizeCanvas();

    // Preload after hydration so the first pointer action does not lose the
    // visible burst to dynamic-import latency. Keep workers off: the site's CSP
    // does not allow blob workers, and this tiny burst does not need one.
    confettiRef.current = import("canvas-confetti").then((m) =>
      m.default.create(canvas, {
        disableForReducedMotion: true,
        resize: false,
        useWorker: false,
      }),
    );

    const isTrigger = (target: EventTarget | null) =>
      target instanceof Element && Boolean(target.closest("[data-confetti]"));

    const fireAt = async (clientX: number, clientY: number) => {
      resizeCanvas();
      const dpr = pixelRatio();
      const fire = await confettiRef.current;
      fire?.({
        particleCount: 28,
        spread: 78,
        startVelocity: 36 * dpr,
        scalar: 0.9 * dpr,
        ticks: 100,
        colors: [...CONFETTI_COLORS],
        origin: {
          x: clientX / document.documentElement.clientWidth,
          y: clientY / window.innerHeight,
        },
        disableForReducedMotion: true,
      });
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 || !isTrigger(e.target)) return;
      void fireAt(e.clientX, e.clientY);
    };

    window.addEventListener("resize", resizeCanvas);
    window.visualViewport?.addEventListener("resize", resizeCanvas);
    document.addEventListener("pointerdown", onPointerDown, { capture: true });
    return () => {
      window.removeEventListener("resize", resizeCanvas);
      window.visualViewport?.removeEventListener("resize", resizeCanvas);
      document.removeEventListener("pointerdown", onPointerDown, { capture: true });
      void confettiRef.current?.then((fire) => fire.reset());
      canvas.remove();
    };
  }, [reduced]);

  return null;
}
