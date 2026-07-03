import { work } from "@/lib/content";
import { Container } from "@/components/ui/Container";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { ScrollReveal } from "@/components/interactions/ScrollReveal";
import { WaveComet } from "@/components/interactions/WaveComet";
import { WorkCarousel } from "@/components/interactions/WorkCarousel";

/**
 * Work — the portfolio section.
 *
 * Sand background with the animated `WaveComet` divider at the top (cream above,
 * sand below), a scroll-revealed heading, and the splash `WorkCarousel`. The
 * carousel is the primary display on every device; its SSR first-slide is the
 * no-JS fallback.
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

        <div className="mt-10">
          <WorkCarousel />
        </div>
      </Container>
    </section>
  );
}
