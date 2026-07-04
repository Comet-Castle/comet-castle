import { projects, work } from "@/lib/content";
import { Container } from "@/components/ui/Container";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { ScrollReveal, ScrollRevealGroup } from "@/components/interactions/ScrollReveal";
import { LazyWorkCarousel } from "@/components/interactions/LazyWorkCarousel";

/**
 * Work — the portfolio section.
 *
 * Sand background. The animated `WaveComet` divider now lives at the bottom of
 * the Hero (so the hero's sprinkles show through above the seam); this section
 * starts in sand just below it. An `sr-only` list of every project keeps them in
 * the SSR HTML for SEO / screen readers even though the carousel hydrates
 * client-side.
 */
export function Work() {
  return (
    <section id="work" className="relative scroll-mt-20 bg-sand pb-20 md:pb-24">
      <Container className="pt-12 md:pt-16">
        <ScrollRevealGroup bounce className="mx-auto max-w-[560px] text-center">
          <SectionLabel accent="blue">{work.eyebrow}</SectionLabel>
          <h2 className="mt-3 font-display text-4xl font-extrabold leading-none tracking-tight text-navy md:text-[58px]">
            {work.heading}
          </h2>
          <p className="mx-auto mt-2 max-w-md font-body text-lg text-muted">
            {work.lede}
          </p>
        </ScrollRevealGroup>

        {/* All projects in SSR HTML for SEO / AT (the carousel is client-only). */}
        <ul className="sr-only">
          {projects.map((p) => (
            <li key={p.id}>
              {p.name} — {p.tech} — {p.url}
            </li>
          ))}
        </ul>

        <ScrollReveal drop delay={0.3} className="mt-10">
          <LazyWorkCarousel />
        </ScrollReveal>
      </Container>
    </section>
  );
}
