import type { ReactNode } from "react";
import { COLORS } from "@/lib/constants";

/** Default traffic-light colours (red/yellow/blue). */
const DEFAULT_DOTS: readonly string[] = [COLORS.red, COLORS.yellow, COLORS.blue];

/**
 * TrafficLights — the three window dots. `colors` lets the carousel cycle them
 * per slide; defaults to the brand triad for static cards.
 */
function TrafficLights({ colors = DEFAULT_DOTS }: { colors?: readonly string[] }) {
  return (
    <span className="flex items-center gap-2" aria-hidden="true">
      {colors.map((c, i) => (
        <span key={i} className="h-3 w-3 rounded-full" style={{ background: c }} />
      ))}
    </span>
  );
}

export interface BrowserFrameProps {
  /** URL shown in the address pill (no protocol). */
  url: string;
  /** Optional destination for the URL pill. */
  urlHref?: string;
  /** Traffic-light colours (3). Defaults to red/yellow/blue. */
  dotColors?: readonly string[];
  /** Body content (the page preview). Caller provides sizing + background. */
  children: ReactNode;
  className?: string;
  /** Play the one-time chrome build-in (traffic lights, then the URL bar). */
  buildIn?: boolean;
  /** Delay (s) before the traffic lights pop in; the URL bar follows shortly after. */
  buildDelay?: number;
}

/**
 * BrowserFrame — the browser-mockup chrome (traffic dots + URL pill) wrapping a
 * body slot. Reused by the Work grid fallback and the carousel.
 *
 * When `buildIn` is set, the chrome assembles itself once: traffic lights pop
 * in first, then the URL bar drops in shortly after.
 */
export function BrowserFrame({
  url,
  urlHref,
  dotColors,
  children,
  className = "",
  buildIn = false,
  buildDelay = 0,
}: BrowserFrameProps) {
  const dotsStyle = buildIn ? { animationDelay: `${buildDelay}s` } : undefined;
  const barStyle = buildIn ? { animationDelay: `${buildDelay + 0.15}s` } : undefined;

  return (
    <div
      // Marks the whole browser card as a hero-word collider (revision 14):
      // tossed hero words land on / tip off this surface. `useTossPhysics`
      // discovers any `[data-toss-collider]` element and mirrors it as a static
      // physics body. Purely additive — no effect when the toss toys are off.
      data-toss-collider
      className={`rounded-[24px] bg-white p-3 shadow-[0_12px_0_#e6e1d6,0_30px_50px_-22px_rgba(0,0,0,0.28)] ${className}`}
    >
      <div className="flex items-center gap-2 px-2 pb-3">
        <span className={buildIn ? "cc-pop-in" : ""} style={dotsStyle}>
          <TrafficLights colors={dotColors} />
        </span>
        {urlHref ? (
          <a
            href={urlHref}
            target="_blank"
            rel="noreferrer"
            className={`ml-2 flex min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-[9px] bg-[#f4f2ec] px-3.5 py-1.5 font-mono text-[13px] font-semibold text-[#4d5868] transition-[background-color,transform] duration-150 hover:-translate-y-0.5 hover:bg-white focus-visible:outline-blue ${buildIn ? "cc-drop-in" : ""}`}
            style={barStyle}
            aria-label={`Open ${url} in a new tab`}
          >
            <span className="text-[#3aa76d]" aria-hidden="true">
              🔒
            </span>
            <span className="truncate">{url}</span>
          </a>
        ) : (
          <span
            className={`ml-2 flex flex-1 items-center gap-2 rounded-[9px] bg-[#f4f2ec] px-3.5 py-1.5 font-mono text-[13px] font-semibold text-[#4d5868] ${buildIn ? "cc-drop-in" : ""}`}
            style={barStyle}
          >
            <span className="text-[#3aa76d]" aria-hidden="true">
              🔒
            </span>
            <span className="truncate">{url}</span>
          </span>
        )}
      </div>
      <div className="overflow-hidden rounded-[16px]">{children}</div>
    </div>
  );
}
