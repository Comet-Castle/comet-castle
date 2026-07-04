import { ticker } from "@/lib/content";

/** Sparkle colour cycles red → blue → white for visual rhythm. */
const SPARK = ["text-red", "text-blue", "text-white"] as const;

/**
 * Ticker — the rotated yellow marquee ribbon straddling the Work / How-we-build
 * seam. Two identical full-width groups are animated by exactly one group width
 * (`translateX(-50%)`), preventing the partial-loop snap-back.
 */
export function Ticker() {
  const words = [...ticker, ...ticker];
  const units = words.flatMap((word, i) => [
    { id: `${word}-${i}-word`, label: word, spark: false, color: "text-navy" },
    { id: `${word}-${i}-spark`, label: "✦", spark: true, color: SPARK[i % SPARK.length] },
  ]);

  const group = (prefix: string) => (
    <span className="flex w-1/2 shrink-0 items-center">
      {units.map((unit) => (
        <span
          key={`${prefix}-${unit.id}`}
          className="flex w-[4.166666%] shrink-0 justify-center"
        >
          <span
            className={`font-display text-[13px] font-extrabold uppercase tracking-[0.07em] sm:text-base sm:tracking-[0.09em] md:text-[21px] md:tracking-[0.11em] ${unit.color}`}
            aria-hidden={unit.spark ? "true" : undefined}
          >
            {unit.label}
          </span>
        </span>
      ))}
    </span>
  );

  return (
    <div aria-hidden="true" className="relative z-[6] -my-6 rotate-[-1.6deg] overflow-hidden bg-yellow py-4 shadow-[0_9px_0_#d69a08,0_-9px_0_#d69a08] md:-my-8 md:py-5">
      <div className="cc-marquee flex w-[200%] whitespace-nowrap">
        {group("a")}
        {group("b")}
      </div>
    </div>
  );
}
