import Link from "next/link";
import { nav, site } from "@/lib/content";
import { Brick } from "@/components/ui/Brick";
import { Container } from "@/components/ui/Container";

/**
 * SiteHeader — sticky, translucent, backdrop-blurred top bar.
 *
 * Two-tone COMET/CASTLE wordmark + a "Work" text link + a "Start a project"
 * brick CTA. Server Component (no client interactivity).
 */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 bg-cream/80 backdrop-blur-md">
      <Container className="flex items-center justify-between py-3.5">
        <Link
          href="#top"
          aria-label={`${site.name} — home`}
          className="flex flex-col font-display text-[20px] font-extrabold leading-[0.82] tracking-tight no-underline md:text-[22px]"
        >
          <span className="text-blue">COMET</span>
          <span className="text-red">CASTLE</span>
        </Link>

        <nav className="flex items-center gap-1.5" aria-label="Primary">
          <Link
            href={nav[0].href}
            className="rounded-xl px-3 py-2.5 font-display text-[15px] font-bold text-navy no-underline transition-colors hover:text-blue md:px-4"
          >
            {nav[0].label}
          </Link>
          <Brick color="blue" size="sm" href={nav[1].href}>
            {nav[1].label}
          </Brick>
        </nav>
      </Container>
    </header>
  );
}
