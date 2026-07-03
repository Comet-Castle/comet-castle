import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";

type BrickColor = "blue" | "red" | "yellow" | "navy" | "green" | "cream";
type BrickSize = "sm" | "md";
type BrickVariant = "solid" | "outline";

/** Brand colour → its paired hard "brick" shadow colour. */
const SHADOW: Record<BrickColor, string> = {
  blue: "var(--color-blue-shadow)",
  red: "var(--color-red-shadow)",
  yellow: "var(--color-yellow-shadow)",
  navy: "var(--color-navy-shadow)",
  green: "#136c45",
  cream: "var(--color-cream-shadow)",
};

/** Brand colour → solid fill + readable text colour. */
const FILL: Record<BrickColor, string> = {
  blue: "bg-blue text-white",
  red: "bg-red text-white",
  yellow: "bg-yellow text-navy",
  navy: "bg-navy text-white",
  green: "bg-green text-white",
  cream: "bg-cream text-navy",
};

/** Padding + radius + type size by brick size. */
const SIZE: Record<BrickSize, string> = {
  md: "px-8 py-4 text-[17px] rounded-[15px]",
  sm: "px-5 py-2.5 text-[15px] rounded-[12px]",
};

/**
 * Press effect per size: a resting hard shadow that shortens on hover (brick
 * lifts) and collapses on active (brick is pushed flush). `--sh` carries the
 * shadow colour, set inline per instance.
 */
const PRESS: Record<BrickSize, string> = {
  md: "shadow-[0_8px_0_var(--sh)] hover:shadow-[0_6px_0_var(--sh)] hover:-translate-y-[1.5px] active:translate-y-2 active:shadow-[0_0_0_var(--sh)]",
  sm: "shadow-[0_5px_0_var(--sh)] hover:shadow-[0_3.5px_0_var(--sh)] hover:-translate-y-[1px] active:translate-y-[5px] active:shadow-[0_0_0_var(--sh)]",
};

export interface BrickProps {
  /** Brand colour of the brick face (drives the paired shadow). */
  color?: BrickColor;
  /** `md` (default) or `sm`. */
  size?: BrickSize;
  /** `solid` (filled) or `outline` (cream face + navy outline). */
  variant?: BrickVariant;
  /** Extra classes (merged last). */
  className?: string;
  /** Render as a link when provided; omit for a <button>. */
  href?: string;
  /** <button> type (ignored when `href` is set). */
  type?: "button" | "submit";
  /** Disable the button (ignored for links). */
  disabled?: boolean;
  /** <button> click handler (ignored when `href` is set). */
  onClick?: () => void;
  children: ReactNode;
}

/**
 * Brick — the signature Comet Castle button / link.
 *
 * A rounded rectangle with a hard, zero-blur offset shadow that reads as a 3D
 * brick; pressing it "pushes" it into its shadow. The shadow colour is carried
 * by the `--sh` CSS variable so it always pairs with the fill.
 *
 * Render rules for `href`:
 *  - external `http(s)` URL → plain `<a target="_blank">`
 *  - internal path / hash → Next.js `<Link>`
 *  - omitted → `<button>`
 */
export function Brick({
  color = "blue",
  size = "md",
  variant = "solid",
  className = "",
  href,
  type = "button",
  disabled = false,
  onClick,
  children,
}: BrickProps) {
  const isOutline = variant === "outline";
  const shadowVar = isOutline ? "var(--color-navy-shadow)" : SHADOW[color];
  const face = isOutline
    ? "bg-cream text-navy border-[2.5px] border-navy"
    : FILL[color];

  const classes = [
    "inline-flex items-center justify-center gap-2 font-display font-bold leading-none select-none no-underline",
    "transition-[transform,box-shadow] duration-150 ease-out cursor-pointer",
    "disabled:pointer-events-none disabled:opacity-60",
    face,
    SIZE[size],
    PRESS[size],
    className,
  ].join(" ");

  // Custom properties need a cast to satisfy CSSProperties typing.
  const style = { "--sh": shadowVar } as CSSProperties;

  if (href) {
    // External link → plain anchor in a new tab.
    if (/^https?:\/\//i.test(href)) {
      return (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={classes}
          style={style}
        >
          {children}
        </a>
      );
    }
    // Internal link → Next.js router.
    return (
      <Link href={href} className={classes} style={style}>
        {children}
      </Link>
    );
  }

  // No href → a real <button>.
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={classes} style={style}>
      {children}
    </button>
  );
}
