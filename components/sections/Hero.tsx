"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { hero } from "@/lib/content";
import { Brick } from "@/components/ui/Brick";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Sparkle } from "@/components/ui/Sparkle";
import { SprinkleField } from "@/components/interactions/SprinkleField";
import { WaveComet } from "@/components/interactions/WaveComet";
import { PhysicsControls } from "@/components/interactions/PhysicsControls";
import { PhysicsSliders } from "@/components/interactions/PhysicsSliders";
import { ScoreCounter } from "@/components/interactions/ScoreCounter";
import { BombDrop } from "@/components/interactions/BombDrop";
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

  // Physics-playground panel state. Game mode is non-persistent (the hook resets
  // the score whenever it flips); `showDials` toggles the gravity/bounce sliders.
  const [gameMode, setGameMode] = useState(false);
  const [showDials, setShowDials] = useState(false);
  const {
    loose,
    rebuild,
    score,
    scoreHits,
    setGravity,
    setBouncy,
    dropBomb,
    bomb,
  } = useTossPhysics(h1Ref, enabled, gameMode);

  // One-time mount flag so SSR + no-JS render everything plain and visible;
  // the entrance sequence only plays once the client has hydrated.
  const [mounted, setMounted] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMounted(true), []);
  const play = mounted && !reduced;

  const [w0, w1, w2, w3, w4] = hero.words;
  // White text-stroke gives the cutout "sticker" look from the mockup.
  const sticker = {
    WebkitTextStroke: "3px #fff",
    paintOrder: "stroke fill",
  } as CSSProperties;

  // The hero plays as one tight, continuous build on first mount. Every stage
  // is given as an explicit start time (seconds) below so the timing is easy
  // to read and retune — each stage starts while the previous one is still
  // settling rather than waiting for it to fully finish.
  const WORD_STAGGER = 0.06;
  const EYEBROW_START = 0;
  const WORDS_START = 0.12;
  const COPY_START = 0.55;
  const BUTTONS_START = 0.75;
  const BUTTON_STAGGER = 0.08;
  const HINT_START = 1.05;

  const dropStyle = (i: number): CSSProperties =>
    play ? { animationDelay: `${WORDS_START + i * WORD_STAGGER}s` } : {};

  return (
    <section id="top" className="relative z-40">
      <SprinkleField count={46} seed={11} />

      <div className="relative z-10 mx-auto flex min-h-[68vh] max-w-[940px] flex-col items-center justify-center px-6 pb-20 pt-36 text-center md:min-h-[76vh] md:py-24">
        <span
          className={`inline-block ${play ? "cc-drop-in" : ""}`}
          style={play ? { animationDelay: `${EYEBROW_START}s` } : undefined}
        >
          <SectionLabel accent="blue">{hero.eyebrow}</SectionLabel>
        </span>

        <h1
          ref={h1Ref}
          style={sticker}
          className="mt-4 font-display text-5xl font-extrabold leading-[0.92] tracking-tight text-navy sm:text-7xl md:text-[96px]"
        >
          {/* Each word is its own inline-block; `useTossPhysics` makes them
              grabbable on desktop. The text stays in the DOM either way. On
              first mount each word drops into place like a placed block,
              staggered so the headline reads as assembling itself. */}
          <span
            data-toss-word
            className={`inline-block ${play ? "cc-drop-in" : ""}`}
            style={dropStyle(0)}
          >
            {w0}
          </span>{" "}
          <span
            data-toss-word
            className={`inline-block ${play ? "cc-drop-in" : ""}`}
            style={dropStyle(1)}
          >
            {w1}
          </span>
          <br />
          <span
            data-toss-word
            className={`inline-block ${play ? "cc-drop-in" : ""}`}
            style={dropStyle(2)}
          >
            {w2}
          </span>{" "}
          <span
            data-toss-word
            className={`inline-block ${play ? "cc-drop-in" : ""}`}
            style={dropStyle(3)}
          >
            {w3}
          </span>{" "}
          <span
            data-toss-word
            className={`inline-block text-red ${play ? "cc-drop-in" : ""}`}
            style={dropStyle(4)}
          >
            {w4}
          </span>
        </h1>

        <p
          className={`mt-6 max-w-2xl font-body text-lg text-muted md:text-xl ${play ? "cc-fade-up" : ""}`}
          style={play ? { animationDelay: `${COPY_START}s` } : undefined}
        >
          {hero.lede}
        </p>

        <div className="mt-9 flex flex-wrap justify-center gap-4">
          <Brick
            color="red"
            href={hero.primaryCta.href}
            className={play ? "cc-pop-in" : ""}
            style={play ? { animationDelay: `${BUTTONS_START}s` } : undefined}
          >
            {hero.primaryCta.label}
          </Brick>
          <Brick
            color="navy"
            variant="outline"
            href={hero.secondaryCta.href}
            className={play ? "cc-pop-in" : ""}
            style={play ? { animationDelay: `${BUTTONS_START + BUTTON_STAGGER}s` } : undefined}
          >
            {hero.secondaryCta.label}
          </Brick>
        </div>

        {/* Toss hint / rebuild — desktop pointer + motion only (hidden on touch). */}
        <div className="mt-6 flex min-h-[42px] flex-wrap items-center justify-center gap-4">
          {enabled && !loose && (
            <span
              className={`select-none font-body text-[13px] font-bold text-[#6a6459] ${play ? "cc-fade-up" : ""}`}
              style={play ? { animationDelay: `${HINT_START}s` } : undefined}
            >
              <Sparkle /> {hero.tossHint}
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

      {/* Right-edge control panel — pops out (elastic, right→left) once physics
          mode is active, retracts off screen on rebuild. Bomb, dials toggle, and
          game-mode toggle. Desktop-pointer + motion only. */}
      <PhysicsControls
        active={loose || gameMode || showDials}
        enabled={enabled}
        animate={!reduced}
        gameActive={gameMode}
        onToggleGame={() => setGameMode((v) => !v)}
        onBomb={dropBomb}
        dialsActive={showDials}
        onToggleDials={() => setShowDials((v) => !v)}
      />

      {/* Game-mode HUD — top-center score pill + floating "+1"s. Shows while game
          mode is on; resets each time it's toggled. */}
      <ScoreCounter
        active={gameMode}
        enabled={enabled}
        score={score}
        scoreHits={scoreHits}
        animate={!reduced}
      />

      {/* Gravity + bounciness tuning dials — hidden by default, revealed by the
          panel's dials toggle. Two independent vertical sliders, update live. */}
      <PhysicsSliders
        active={showDials}
        enabled={enabled}
        animate={!reduced}
        onGravity={setGravity}
        onBouncy={setBouncy}
      />

      {/* Bomb prop — a physics body that falls to the bottom, rests, then
          detonates; this mirrors its live position + fires the flash/confetti. */}
      <BombDrop bomb={bomb} enabled={enabled} />
    </section>
  );
}
