import { ticker } from "@/lib/content";
import { ScrollReveal } from "@/components/interactions/ScrollReveal";

/** Sparkle colour cycles red → blue → white for visual rhythm. */
const SPARK = ["text-red", "text-blue", "text-white"] as const;

/**
 * Ticker — the rotated yellow marquee ribbon straddling the Work / How-we-build
 * seam. Two identical content groups are animated by exactly one group width
 * (`translateX(-50%)`), preventing the partial-loop snap-back while keeping
 * mobile spacing readable.
 */
export function Ticker() {
  const words = [...ticker, ...ticker];
  const units = words.flatMap((word, i) => [
    { id: `${word}-${i}-word`, label: word, spark: false, color: "text-navy" },
    { id: `${word}-${i}-spark`, label: "✦", spark: true, color: SPARK[i % SPARK.length] },
  ]);

  const group = (prefix: string) => (
    <span className="flex shrink-0 items-center gap-6 pr-6 sm:gap-8 sm:pr-8 md:gap-10 md:pr-10">
      {units.map((unit) => (
        <span
          key={`${prefix}-${unit.id}`}
          className={`font-display text-base font-extrabold uppercase tracking-[0.08em] sm:text-lg sm:tracking-[0.1em] md:text-[21px] md:tracking-[0.11em] ${unit.color}`}
          aria-hidden={unit.spark ? "true" : undefined}
        >
          {unit.label}
        </span>
      ))}
    </span>
  );

  return (
    <ScrollReveal
      ariaHidden
      className="relative z-[6] -my-6 rotate-[-1.6deg] overflow-hidden bg-yellow py-4 shadow-[0_9px_0_#d69a08,0_-9px_0_#d69a08] md:-my-8 md:py-5"
    >
      <div className="cc-marquee flex w-max whitespace-nowrap">
        {group("a")}
        {group("b")}
      </div>
    </ScrollReveal>
  );
}
