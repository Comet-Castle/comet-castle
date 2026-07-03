import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Hero } from "@/components/sections/Hero";
import { Work } from "@/components/sections/Work";
import { Ticker } from "@/components/sections/Ticker";
import { HowWeBuild } from "@/components/sections/HowWeBuild";
import { Contact } from "@/components/sections/Contact";

/**
 * Home — composes the one-page site in source order. Sections are static in
 * Phase 1 (no signature interactions yet); each owns its own responsive layout
 * and pulls copy/data from `lib/content.ts`.
 */
export default function Home() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <Hero />
        <Work />
        <Ticker />
        <HowWeBuild />
        <Contact />
      </main>
      <SiteFooter />
    </>
  );
}
