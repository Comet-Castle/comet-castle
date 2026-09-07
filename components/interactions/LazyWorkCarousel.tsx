"use client";

import dynamic from "next/dynamic";
import { projects } from "@/lib/content";
import { BrowserFrame } from "@/components/ui/BrowserFrame";
import { ScreenshotBadge } from "@/components/ui/ScreenshotBadge";

/**
 * Static SSR/no-JS fallback for the carousel — project 0 as a browser card, so
 * there's meaningful content (and the first slide) before the interactive
 * carousel hydrates, and for crawlers / no-JS visitors.
 */
function Fallback() {
  const p = projects[0];
  return (
    <div className="relative">
      <BrowserFrame url={p.url} urlHref={`https://${p.url}`}>
        <div className="relative flex h-[300px] items-center justify-center bg-[repeating-linear-gradient(45deg,#e7edf5_0_15px,#f2f6fa_15px_30px)] sm:h-[400px]">
          {p.image ? (
            <a
              href={`https://${p.url}`}
              target="_blank"
              rel="noreferrer"
              aria-label={`Open ${p.name} website in a new tab`}
              className="cc-eye-cursor absolute inset-0 bg-cover bg-top bg-no-repeat cc-demo-pan"
              style={{ backgroundImage: `url(${p.image})` }}
            />
          ) : (
            <span className="font-mono text-[13px] font-semibold text-[#a9b6c6]">
              ◇ {p.name.toLowerCase()}
            </span>
          )}
          <a
            href={`https://${p.url}`}
            target="_blank"
            rel="noreferrer"
            aria-label={`Open ${p.name} website in a new tab`}
            className="absolute bottom-4 left-4 flex max-w-[calc(100%-12rem)] cursor-pointer items-center gap-3 rounded-[14px] bg-white px-4 py-2 shadow-[0_6px_18px_rgba(0,0,0,0.14)] sm:max-w-none"
          >
            <span className="font-display text-lg font-extrabold text-navy">
              {p.name}
            </span>
            <span className="rounded-lg bg-blue px-2.5 py-1 font-body text-[11px] font-bold text-white">
              {p.tech}
            </span>
          </a>
        </div>
      </BrowserFrame>
      {p.image && <ScreenshotBadge projectName={p.name} href={`https://${p.url}`} />}
    </div>
  );
}

/**
 * LazyWorkCarousel — defers the interactive carousel (and its `motion`
 * dependency) until after hydration via `next/dynamic` (ssr: false). Shows the
 * static fallback until then. Must be a Client Component for `ssr: false`.
 */
const WorkCarousel = dynamic(() => import("./WorkCarousel").then((m) => m.WorkCarousel), {
  ssr: false,
  loading: () => <Fallback />,
});

export function LazyWorkCarousel() {
  return <WorkCarousel />;
}
