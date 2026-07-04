import Link from "next/link";
import { nav, site } from "@/lib/content";
import { Brick } from "@/components/ui/Brick";
import { Container } from "@/components/ui/Container";

/**
 * SiteHeader — larger, non-sticky top bar.
 *
 * Two-tone COMET/CASTLE wordmark + a "Work" text link + a "Start a project"
 * brick CTA. Server Component (no client interactivity).
 */
export function SiteHeader() {
  return (
    <header className="relative z-50 bg-cream/90">
      <Container className="flex items-center justify-between py-5 md:py-6">
        <Link
          href="#top"
          aria-label={`${site.name} — home`}
          className="flex flex-col font-display text-[24px] font-extrabold leading-[0.82] tracking-tight no-underline md:text-[28px]"
        >
          <span className="text-blue">COMET</span>
          <span className="text-red">CASTLE</span>
        </Link>

        <nav className="flex items-center gap-2 md:gap-3" aria-label="Primary">
          <Brick color="cream" size="sm" variant="outline" href={nav[0].href}>
            {nav[0].label}
          </Brick>
          <Brick color="cream" size="sm" variant="outline" href={nav[1].href}>
            {nav[1].label}
          </Brick>
        </nav>
      </Container>
    </header>
  );
}
