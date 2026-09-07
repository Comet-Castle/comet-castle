import type { CSSProperties, ReactNode } from "react";
import type { BuildBlockColor } from "@/lib/content";

/** Section palette: face colour, readable text, paired hard shadow. */
const LOOK: Record<BuildBlockColor, { bg: string; text: string; shadow: string }> = {
  ink: { bg: "#0f2446", text: "text-white", shadow: "#081733" },
  cream: {
    bg: "var(--color-cream)",
    text: "text-navy",
    shadow: "var(--color-cream-shadow)",
  },
  blue: {
    bg: "var(--color-blue)",
    text: "text-white",
    shadow: "var(--color-blue-shadow)",
  },
  yellow: {
    bg: "var(--color-yellow)",
    text: "text-navy",
    shadow: "var(--color-yellow-shadow)",
  },
  red: { bg: "var(--color-red)", text: "text-white", shadow: "var(--color-red-shadow)" },
  navyLight: { bg: "#1d3a6b", text: "text-white", shadow: "#0c1830" },
};

export interface BuildBlockProps {
  color: BuildBlockColor;
  title: string;
  subtitle: string;
  /** Extra classes, e.g. an initial playful rotation (straightened on hover). */
  className?: string;
  /** Enable the hover lift/straighten (default true; false for the drag stage). */
  hover?: boolean;
  children?: ReactNode;
}

/**
 * BuildBlock — the visual "LEGO brick" used in the How-we-build section.
 *
 * A rounded card with four stud knobs on top and a hard offset shadow. This is
 * the pure visual; the drag/snap behaviour is layered on by the interactive
 * stage in Phase 3. Hover straightens any base rotation and lifts the brick.
 */
export function BuildBlock({
  color,
  title,
  subtitle,
  className = "",
  hover = true,
  children,
}: BuildBlockProps) {
  const look = LOOK[color];
  const style = { "--sh": look.shadow, background: look.bg } as CSSProperties;
  const hoverCls = hover ? "hover:-translate-y-2 hover:rotate-0" : "";

  return (
    <div
      style={style}
      className={`group relative select-none rounded-[24px] px-5 pb-6 pt-7 text-center shadow-[0_12px_0_var(--sh)] transition-transform duration-200 ${hoverCls} ${look.text} ${className}`}
    >
      {/* Stud knobs (decorative LEGO top), tinted to match the face. */}
      <div
        className="absolute -top-2 left-0 right-0 flex justify-center gap-2"
        aria-hidden="true"
      >
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className="h-[16px] w-[24px] rounded-t-[9px] rounded-b-[3px]"
            style={{ background: look.bg }}
          />
        ))}
      </div>
      <div className="font-display text-[26px] font-extrabold leading-none">{title}</div>
      <div className="mt-1.5 font-body text-sm font-semibold opacity-80">{subtitle}</div>
      {children}
    </div>
  );
}
