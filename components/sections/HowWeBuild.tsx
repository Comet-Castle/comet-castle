import { howWeBuild } from "@/lib/content";
import { COLORS } from "@/lib/constants";
import { Container } from "@/components/ui/Container";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Sparkle } from "@/components/ui/Sparkle";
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
    <section className="relative overflow-hidden bg-navy py-24 md:py-32 lg:py-36">
      <SprinkleField count={30} colors={SPRINKLE_COLORS} seed={22} />

      <Container className="relative z-10 text-center">
        <ScrollReveal bounce className="mx-auto max-w-[760px]">
          <SectionLabel accent="yellow">{howWeBuild.eyebrow}</SectionLabel>
          <h2 className="mt-4 font-display text-4xl font-extrabold leading-none tracking-tight text-white md:text-[60px]">
            {howWeBuild.heading}
          </h2>
          <p className="mx-auto mt-4 max-w-[720px] font-body text-lg text-[#aeb8cc] md:text-xl">
            {howWeBuild.ledePrefix}{" "}
            <strong className="font-extrabold text-white">
              {howWeBuild.ledeHighlight}
            </strong>{" "}
            {howWeBuild.ledeSuffix}
          </p>
          {/* "drag me" cue — desktop pointer + motion only (hidden on touch). */}
          <DesktopOnly>
            <p className="mt-5 font-mono text-xs font-bold uppercase tracking-[0.14em] text-yellow">
              <Sparkle /> {howWeBuild.hint}
            </p>
          </DesktopOnly>
        </ScrollReveal>

        <ScrollReveal delay={0.1}>
          <div className="mt-14 md:mt-16">
            <BlockStage />
          </div>
        </ScrollReveal>
      </Container>
    </section>
  );
}
