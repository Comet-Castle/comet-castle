# Interaction reference

## Purpose

Summarize the bespoke interaction behaviors inherited from the original mockup and where their current implementations live.

## Source reference

`reference/extracted.html` contains readable vanilla-JS versions of the original interactions. Read the matching `_setup*` function before changing behavior.

## Hero physics

The hero word toss has evolved beyond the original mockup and now uses Matter.js. See [`hero-physics.md`](./hero-physics.md) for the durable spec.

## WaveComet

Implementation: `components/interactions/WaveComet.tsx`.

The SVG seam path is built from:

```txt
y(t) = 33 + 13·sin(πt·3.2) − 8·sin(πt·6.1 + 1.1)
```

across `N = 72` points. The seam draws with `stroke-dashoffset` animation and cycles brand colors every `draw(2600) + hold(900)` ms. Two stacked paths swap committed vs. leading color roles.

Reduced motion should render a static drawn seam.

## WorkCarousel

Implementation: `components/interactions/WorkCarousel.tsx`.

On slide change:

1. Browser chrome scales out.
2. A curvy paint wall sweeps across to cover the slide.
3. The slide swaps behind the wall.
4. The wall peels away.
5. Chrome rebuilds in a stagger.
6. The company name drops in last.
7. The URL pill types character-by-character.

Auto-advance runs every `4200ms`, pauses on hover, and resets on user interaction. Carousel controls must stay keyboard-operable.

## BlockStage

Implementation: `components/interactions/BlockStage.tsx`.

Blocks drag within the stage. On release, they snap to neighboring edges within a `50px` threshold or to an `8px` grid. Dragging raises z-index, scales up, and adds a stronger shadow.

## Simpler atmosphere pieces

- `SprinkleField` — floating decorative dots/pills.
- `ConfettiBurst` — click bursts via `canvas-confetti`.
- `ScrollReveal` — Motion `whileInView` reveal wrapper.
- `Marquee` — CSS duplicate-and-scroll ticker.

All must respect reduced motion where applicable.
