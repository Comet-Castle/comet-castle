"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { projects } from "@/lib/content";
import { BrowserFrame } from "@/components/ui/BrowserFrame";

/**
 * Static SSR/no-JS fallback for the carousel — project 0 as a browser card, so
 * there's meaningful content (and the first slide) before the interactive
 * carousel hydrates, and for crawlers / no-JS visitors.
 */
function Fallback() {
  const p = projects[0];
  return (
    <BrowserFrame url={p.url}>
      <div className="relative flex h-[300px] items-center justify-center bg-[repeating-linear-gradient(45deg,#e7edf5_0_15px,#f2f6fa_15px_30px)] sm:h-[400px]">
        {p.image ? (
          <Image
            src={p.image}
            alt={`${p.name} website preview`}
            fill
            sizes="(min-width: 768px) 900px, 100vw"
            className="object-cover object-top"
          />
        ) : (
          <span className="font-mono text-[13px] font-semibold text-[#a9b6c6]">
            ◇ {p.name.toLowerCase()}
          </span>
        )}
        <div className="absolute bottom-4 left-4 flex items-center gap-3 rounded-[14px] bg-white px-4 py-2 shadow-[0_6px_18px_rgba(0,0,0,0.14)]">
          <span className="font-display text-lg font-extrabold text-navy">{p.name}</span>
          <span className="rounded-lg bg-blue px-2.5 py-1 font-body text-[11px] font-bold text-white">
            {p.tech}
          </span>
        </div>
      </div>
    </BrowserFrame>
  );
}

/**
 * LazyWorkCarousel — defers the interactive carousel (and its `motion`
 * dependency) until after hydration via `next/dynamic` (ssr: false). Shows the
 * static fallback until then. Must be a Client Component for `ssr: false`.
 */
const WorkCarousel = dynamic(
  () => import("./WorkCarousel").then((m) => m.WorkCarousel),
  { ssr: false, loading: () => <Fallback /> },
);

export function LazyWorkCarousel() {
  return <WorkCarousel />;
}
