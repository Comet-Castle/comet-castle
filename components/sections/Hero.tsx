"use client";

import { useRef } from "react";
import type { CSSProperties } from "react";
import { hero } from "@/lib/content";
import { Brick } from "@/components/ui/Brick";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { SprinkleField } from "@/components/interactions/SprinkleField";
import { WaveComet } from "@/components/interactions/WaveComet";
import { useFinePointer, useReducedMotion } from "@/lib/hooks/useMediaQuery";
import { useTossPhysics } from "@/lib/hooks/useTossPhysics";

/**
 * Hero — the top section with the tossable `<h1>`.
 *
 * On desktop pointer devices with motion allowed, each heading word is grabbable
 * and tossable (physics in `useTossPhysics`); a "grab the words" hint shows
 * beforehand and a "Rebuild the hero" button appears once words are loose. On
 * touch devices or under reduced motion the heading is static and the cues are
 * hidden entirely (decision: toys are desktop-pointer-only).
 *
 * The words always render (SEO/AT-readable); only the playful transform layer
 * is added on top.
 */
export function Hero() {
  const h1Ref = useRef<HTMLHeadingElement>(null);
  const fine = useFinePointer();
  const reduced = useReducedMotion();
  const enabled = fine && !reduced;
  const { loose, rebuild } = useTossPhysics(h1Ref, enabled);

  const [w0, w1, w2, w3, w4] = hero.words;
  // White text-stroke gives the cutout "sticker" look from the mockup.
  const sticker = {
    WebkitTextStroke: "3px #fff",
    paintOrder: "stroke fill",
  } as CSSProperties;

  return (
    <section id="top" className="relative z-40">
      <SprinkleField count={46} seed={11} />

      <div className="relative z-10 mx-auto flex min-h-[68vh] max-w-[940px] flex-col items-center justify-center px-6 pb-20 pt-36 text-center md:min-h-[76vh] md:py-24">
        <SectionLabel accent="blue">{hero.eyebrow}</SectionLabel>

        <h1
          ref={h1Ref}
          style={sticker}
          className="mt-4 font-display text-5xl font-extrabold leading-[0.92] tracking-tight text-navy sm:text-7xl md:text-[96px]"
        >
          {/* Each word is its own inline-block; `useTossPhysics` makes them
              grabbable on desktop. The text stays in the DOM either way. */}
          <span data-toss-word className="inline-block">
            {w0}
          </span>{" "}
          <span data-toss-word className="inline-block">
            {w1}
          </span>
          <br />
          <span data-toss-word className="inline-block">
            {w2}
          </span>{" "}
          <span data-toss-word className="inline-block">
            {w3}
          </span>{" "}
          <span data-toss-word className="inline-block text-red">
            {w4}
          </span>
        </h1>

        <p className="mt-6 max-w-2xl font-body text-lg text-muted md:text-xl">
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

        {/* Toss hint / rebuild — desktop pointer + motion only (hidden on touch). */}
        <div className="mt-6 flex min-h-[42px] flex-wrap items-center justify-center gap-4">
          {enabled && !loose && (
            <span className="select-none font-body text-[13px] font-bold text-[#6a6459]">
              ✦ {hero.tossHint}
            </span>
          )}
          {enabled && loose && (
            <Brick color="yellow" size="sm" onClick={rebuild}>
              ↺ Rebuild the hero
            </Brick>
          )}
        </div>
      </div>

      {/* Wavy cream→sand divider at the hero's bottom (sand wedge below the
          seam; cream + sprinkles show through above). Sits above the sprinkles. */}
      <WaveComet />
    </section>
  );
}
