import { howWeBuild } from "@/lib/content";
import { COLORS } from "@/lib/constants";
import { Container } from "@/components/ui/Container";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { ScrollReveal } from "@/components/interactions/ScrollReveal";
import { SprinkleField } from "@/components/interactions/SprinkleField";
import { BlockStage } from "@/components/interactions/BlockStage";
import { DesktopOnly } from "@/components/interactions/DesktopOnly";

/** Sprinkle palette for the dark section (white + brand yellow/red). */
const SPRINKLE_COLORS: readonly string[] = ["#ffffff", COLORS.yellow, COLORS.red];

/**
 * HowWeBuild — the dark navy section ("Grab a block, let's play.").
 *
 * Renders the heading + copy, a touch-gated "drag me" cue (hidden on touch per
 * the locked decisions), and `BlockStage`, which is interactive on lg+ desktop
 * and a static grid everywhere else.
 */
export function HowWeBuild() {
  return (
    <section className="relative overflow-hidden bg-navy py-16 md:py-20">
      <SprinkleField count={30} colors={SPRINKLE_COLORS} seed={22} />

      <Container className="relative z-10 text-center">
        <ScrollReveal bounce className="mx-auto max-w-[560px]">
          <SectionLabel accent="yellow">{howWeBuild.eyebrow}</SectionLabel>
          <h2 className="mt-3 font-display text-4xl font-extrabold leading-none tracking-tight text-white md:text-[52px]">
            {howWeBuild.heading}
          </h2>
          <p className="mx-auto mt-2.5 max-w-[560px] font-body text-lg text-[#aeb8cc]">
            {howWeBuild.ledePrefix}{" "}
            <strong className="font-extrabold text-white">
              {howWeBuild.ledeHighlight}
            </strong>{" "}
            {howWeBuild.ledeSuffix}
          </p>
          {/* "drag me" cue — desktop pointer + motion only (hidden on touch). */}
          <DesktopOnly>
            <p className="mt-3.5 font-mono text-xs font-bold uppercase tracking-[0.14em] text-yellow">
              ✦ {howWeBuild.hint}
            </p>
          </DesktopOnly>
        </ScrollReveal>

        <ScrollReveal delay={0.1}>
          <div className="mt-10">
            <BlockStage />
          </div>
        </ScrollReveal>
      </Container>
    </section>
  );
}
