import { Brick } from "@/components/ui/Brick";
import { SectionLabel } from "@/components/ui/SectionLabel";

/**
 * Phase 0 placeholder page.
 *
 * Proves the design system is wired: Tailwind v4 tokens render, next/font
 * (Baloo 2 + Hanken Grotesk) loads, and the `Brick` / `SectionLabel`
 * primitives work. Replaced by the composed section layout in Phase 1.
 */
export default function Home() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-3xl flex-col items-center justify-center gap-8 px-6 text-center">
      <SectionLabel accent="blue">Design system online</SectionLabel>

      <h1 className="font-display text-5xl font-extrabold leading-[0.95] tracking-tight text-navy sm:text-6xl">
        Websites built <span className="text-red">brick by brick.</span>
      </h1>

      <p className="max-w-md font-body text-lg text-muted">
        Comet Castle — boutique web studio. This page confirms the foundation
        (Tailwind v4, next/font, brand tokens) is live.
      </p>

      <div className="flex flex-wrap items-center justify-center gap-4">
        <Brick color="red" href="#work">
          Start a project →
        </Brick>
        <Brick color="navy" variant="outline" href="#work">
          See our work
        </Brick>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <Brick color="blue" size="sm">
          Blue brick
        </Brick>
        <Brick color="yellow" size="sm">
          Yellow brick
        </Brick>
        <Brick color="green" size="sm">
          Green brick
        </Brick>
      </div>
    </main>
  );
}
