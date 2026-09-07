import Link from "next/link";
import { nav, site } from "@/lib/content";
import { Brick } from "@/components/ui/Brick";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { Container } from "@/components/ui/Container";
import { ScrollRevealGroup } from "@/components/interactions/ScrollReveal";

/**
 * SiteHeader — larger, non-sticky top bar.
 *
 * Two-tone COMET/CASTLE wordmark + a "Work" text link + a "Start a project"
 * brick CTA. Server Component (no client interactivity) — the entrance
 * stagger is handled by the client `ScrollRevealGroup` child.
 */
export function SiteHeader() {
  return (
    <header className="absolute inset-x-0 top-0 z-50 bg-transparent">
      <Container className="flex items-center justify-center py-3 md:justify-between md:py-4">
        <ScrollRevealGroup drop className="contents">
          <Link
            href="#top"
            aria-label={`${site.name} — home`}
            className="block no-underline"
          >
            <BrandLogo className="w-[230px] md:w-[281px]" />
          </Link>

          <nav
            className="hidden items-center gap-2 md:flex md:gap-3"
            aria-label="Primary"
          >
            <Brick color="cream" size="sm" variant="outline" href={nav[0].href}>
              {nav[0].label}
            </Brick>
            <Brick color="cream" size="sm" variant="outline" href={nav[1].href}>
              {nav[1].label}
            </Brick>
          </nav>
        </ScrollRevealGroup>
      </Container>
    </header>
  );
}
