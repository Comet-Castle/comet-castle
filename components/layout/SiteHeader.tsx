import Link from "next/link";
import { nav, site } from "@/lib/content";
import { Brick } from "@/components/ui/Brick";
import { BrandLogo } from "@/components/ui/BrandLogo";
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
      <Container className="flex items-center justify-between py-3 md:py-4">
        <Link
          href="#top"
          aria-label={`${site.name} — home`}
          className="block no-underline"
        >
          <BrandLogo className="w-[230px] md:w-[281px]" />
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
