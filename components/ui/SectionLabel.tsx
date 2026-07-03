import type { ReactNode } from "react";

type Accent = "blue" | "red" | "yellow" | "navy";

/** Accent → text colour for the label text. */
const ACCENT: Record<Accent, string> = {
  blue: "text-blue",
  red: "text-red",
  yellow: "text-yellow",
  navy: "text-navy",
};

export interface SectionLabelProps {
  /** Colour of the label text. */
  accent?: Accent;
  /** Show the trailing ✦ sparkle (default true). */
  sparkle?: boolean;
  className?: string;
  children: ReactNode;
}

/**
 * SectionLabel — the small uppercase mono "eyebrow" above each heading
 * (e.g. "BOUTIQUE WEB STUDIO ✦"). Tracked-out, mono, with a brand sparkle.
 */
export function SectionLabel({
  accent = "blue",
  sparkle = true,
  className = "",
  children,
}: SectionLabelProps) {
  return (
    <span
      className={`inline-flex items-center gap-[7px] font-mono text-[12px] font-bold uppercase leading-none tracking-[0.16em] ${ACCENT[accent]} ${className}`}
    >
      {children}
      {sparkle && (
        <span aria-hidden="true" className="text-red">
          ✦
        </span>
      )}
    </span>
  );
}
