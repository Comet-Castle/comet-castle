import type { CSSProperties } from "react";
import { work } from "@/lib/content";

export interface ScreenshotBadgeProps {
  /** Project display name, used for the accessible link label. */
  projectName: string;
  /** Fully qualified live-site URL. */
  href: string;
  /** Play the one-time pop-in (after the rest of the preview has built). */
  buildIn?: boolean;
  /** Delay (s) before the pop-in plays. */
  buildDelay?: number;
}

/**
 * ScreenshotBadge — small note over work previews clarifying that the embedded
 * preview is a static screenshot while offering a direct path to the live site.
 */
export function ScreenshotBadge({
  projectName,
  href,
  buildIn = false,
  buildDelay = 0,
}: ScreenshotBadgeProps) {
  const style = buildIn
    ? ({ animationDelay: `${buildDelay}s` } as CSSProperties)
    : undefined;
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={`Open the live ${projectName} website in a new tab for the full experience`}
      style={style}
      className={`absolute -bottom-5 -right-1 z-30 inline-flex items-center gap-2 rotate-[-3deg] rounded-[11px] bg-red px-3.5 py-2 text-center font-body text-[12px] font-bold leading-tight text-white shadow-[0_4px_0_var(--color-red-shadow)] transition-transform hover:-rotate-2 hover:-translate-y-0.5 focus-visible:outline-blue active:translate-y-0.75 active:shadow-none sm:-right-3 sm:text-[13px] ${buildIn ? "cc-pop-in" : ""}`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        className="size-5.5 shrink-0 sm:size-6"
      >
        <path
          d="M7 17L17 7M17 7H9M17 7V15"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span>
        <span className="block">{work.previewBadge.eyebrow}</span>
        <span className="block">{work.previewBadge.cta}</span>
      </span>
    </a>
  );
}
