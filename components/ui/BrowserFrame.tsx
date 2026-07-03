import type { ReactNode } from "react";

/** Decorative traffic-light dots (red/yellow/blue). */
function TrafficLights() {
  return (
    <span className="flex items-center gap-2" aria-hidden="true">
      <span className="h-3 w-3 rounded-full bg-red" />
      <span className="h-3 w-3 rounded-full bg-yellow" />
      <span className="h-3 w-3 rounded-full bg-blue" />
    </span>
  );
}

export interface BrowserFrameProps {
  /** URL shown in the address pill (no protocol). */
  url: string;
  /** Body content (the page preview). Caller provides sizing + background. */
  children: ReactNode;
  className?: string;
}

/**
 * BrowserFrame — the browser-mockup chrome (traffic dots + URL pill) wrapping a
 * body slot. Reused by the Work grid cards (Phase 1) and the carousel (Phase 2).
 */
export function BrowserFrame({ url, children, className = "" }: BrowserFrameProps) {
  return (
    <div
      className={`rounded-[24px] bg-white p-3 shadow-[0_12px_0_#e6e1d6,0_30px_50px_-22px_rgba(0,0,0,0.28)] ${className}`}
    >
      <div className="flex items-center gap-2 px-2 pb-3">
        <TrafficLights />
        <span className="ml-2 flex flex-1 items-center gap-2 rounded-[9px] bg-[#f4f2ec] px-3.5 py-1.5 font-mono text-[13px] font-semibold text-[#8f9aac]">
          <span className="text-[#3aa76d]" aria-hidden="true">
            🔒
          </span>
          <span className="truncate">{url}</span>
        </span>
      </div>
      <div className="overflow-hidden rounded-[16px]">{children}</div>
    </div>
  );
}
