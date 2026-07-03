import { howWeBuild } from "@/lib/content";
import { COLORS } from "@/lib/constants";
import { BuildBlock } from "@/components/ui/BuildBlock";
import { Container } from "@/components/ui/Container";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { ScrollReveal } from "@/components/interactions/ScrollReveal";
import { SprinkleField } from "@/components/interactions/SprinkleField";

/** Sprinkle palette for the dark section (white + brand yellow/red). */
const SPRINKLE_COLORS: readonly string[] = ["#ffffff", COLORS.yellow, COLORS.red];

/**
 * Per-index playful rotations for the static grid (straightened on hover via
 * BuildBlock's `hover:rotate-0`). Phase 3's drag stage ignores these.
 */
const ROTATIONS = [
  "rotate-[-3deg]",
  "rotate-[4deg]",
  "rotate-[-2deg]",
  "rotate-[3deg]",
  "rotate-[-4deg]",
  "rotate-[2deg]",
  "rotate-[-3deg]",
];

/**
 * HowWeBuild — the dark navy section ("Grab a block, let's play.").
 *
 * Renders the seven "how we build" blocks as a responsive static grid in Phase
 * 2. Phase 3 swaps this for the interactive drag-and-snap stage (desktop
 * pointer only); this grid remains the touch / reduced-motion fallback.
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
          <p className="mt-3.5 font-mono text-xs font-bold uppercase tracking-[0.14em] text-yellow">
            ✦ {howWeBuild.hint}
          </p>
        </ScrollReveal>

        <ScrollReveal delay={0.1}>
          <div className="mt-10 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
            {howWeBuild.blocks.map((block, i) => (
              <BuildBlock
                key={block.id}
                color={block.color}
                title={block.title}
                subtitle={block.subtitle}
                className={ROTATIONS[i % ROTATIONS.length]}
              />
            ))}
          </div>
        </ScrollReveal>
      </Container>
    </section>
  );
}
