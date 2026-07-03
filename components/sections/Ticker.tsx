import { ticker } from "@/lib/content";

/** Sparkle colour cycles red → blue → white for visual rhythm. */
const SPARK = ["text-red", "text-blue", "text-white"] as const;

/**
 * Ticker — the rotated yellow marquee ribbon straddling the Work / How-we-build
 * seam. The word list is duplicated so the CSS marquee loops seamlessly at
 * -50%. Paused under `prefers-reduced-motion` (see globals.css).
 */
export function Ticker() {
  const group = (prefix: string) => (
    <span className="flex gap-12 pr-12">
      {ticker.map((word, i) => (
        <span
          key={`${prefix}-${word}`}
          className="font-display text-xl font-extrabold uppercase tracking-[0.12em] text-navy md:text-[23px]"
        >
          {word}{" "}
          <span className={SPARK[i % SPARK.length]} aria-hidden="true">
            ✦
          </span>
        </span>
      ))}
    </span>
  );

  return (
    <div aria-hidden="true" className="relative z-[6] -my-6 rotate-[-1.6deg] overflow-hidden bg-yellow py-4 shadow-[0_9px_0_#d69a08,0_-9px_0_#d69a08] md:-my-8 md:py-5">
      <div className="cc-marquee flex w-max whitespace-nowrap">
        {group("a")}
        {group("b")}
      </div>
    </div>
  );
}
