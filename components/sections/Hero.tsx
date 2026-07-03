import type { CSSProperties } from "react";
import { hero } from "@/lib/content";
import { Brick } from "@/components/ui/Brick";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { SprinkleField } from "@/components/interactions/SprinkleField";

/**
 * Hero — the top section.
 *
 * Cream background, eyebrow label, the tossable `<h1>` ("Websites built brick by
 * brick."), supporting copy, and two CTAs. In Phase 1 the heading words are
 * static (each wrapped in an `inline-block` span ready to become draggable in
 * Phase 3). The "grab the words & toss them" hint is deferred to Phase 3.
 */
export function Hero() {
  const [w0, w1, w2, w3, w4] = hero.words;
  // White text-stroke gives the cutout "sticker" look from the mockup.
  const sticker = {
    WebkitTextStroke: "3px #fff",
    paintOrder: "stroke fill",
  } as CSSProperties;

  return (
    <section id="top" className="relative">
      <SprinkleField count={46} seed={11} />
      <div className="relative z-10 mx-auto flex min-h-[68vh] max-w-[940px] flex-col items-center justify-center px-6 py-20 text-center md:min-h-[76vh] md:py-24">
        <SectionLabel accent="blue">{hero.eyebrow}</SectionLabel>

        <h1
          style={sticker}
          className="mt-4 font-display text-5xl font-extrabold leading-[0.92] tracking-tight text-navy sm:text-7xl md:text-[96px]"
        >
          {/* Each word is its own inline-block — Phase 3 makes these tossable. */}
          <span className="inline-block">{w0}</span>{" "}
          <span className="inline-block">{w1}</span>
          <br />
          <span className="inline-block">{w2}</span>{" "}
          <span className="inline-block">{w3}</span>{" "}
          <span className="inline-block text-red">{w4}</span>
        </h1>

        <p className="mt-6 max-w-xl font-body text-lg text-muted md:text-xl">
          {hero.lede}
        </p>

        <div className="mt-9 flex flex-wrap justify-center gap-4">
          <Brick color="red" href={hero.primaryCta.href}>
            {hero.primaryCta.label}
          </Brick>
          <Brick color="navy" variant="outline" href={hero.secondaryCta.href}>
            {hero.secondaryCta.label}
          </Brick>
        </div>
      </div>
    </section>
  );
}
