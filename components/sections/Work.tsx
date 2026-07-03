import { projects, work } from "@/lib/content";
import { Container } from "@/components/ui/Container";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { ScrollReveal } from "@/components/interactions/ScrollReveal";
import { WaveComet } from "@/components/interactions/WaveComet";
import { LazyWorkCarousel } from "@/components/interactions/LazyWorkCarousel";

/**
 * Work — the portfolio section.
 *
 * Sand background with the animated `WaveComet` divider at the top, a
 * scroll-revealed heading, and the lazy-loaded splash `WorkCarousel`. An
 * `sr-only` list of every project keeps them in the SSR HTML for SEO / screen
 * readers even though the carousel itself hydrates client-side.
 */
export function Work() {
  return (
    <section id="work" className="relative scroll-mt-20 bg-sand pb-20 md:pb-24">
      <WaveComet />
      <Container className="pt-5">
        <ScrollReveal bounce className="mx-auto max-w-[560px] text-center">
          <SectionLabel accent="blue">{work.eyebrow}</SectionLabel>
          <h2 className="mt-3 font-display text-4xl font-extrabold leading-none tracking-tight text-navy md:text-[58px]">
            {work.heading}
          </h2>
          <p className="mx-auto mt-2 max-w-md font-body text-lg text-muted">
            {work.lede}
          </p>
        </ScrollReveal>

        {/* All projects in SSR HTML for SEO / AT (the carousel is client-only). */}
        <ul className="sr-only">
          {projects.map((p) => (
            <li key={p.id}>
              {p.name} — {p.tech} — {p.url}
            </li>
          ))}
        </ul>

        <div className="mt-10">
          <LazyWorkCarousel />
        </div>
      </Container>
    </section>
  );
}
