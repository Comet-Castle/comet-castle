# Design and branding

## Purpose

This guide keeps Comet Castle's visual language, tone, and interaction style consistent as new sections and assets are added.

## Guides

- [`examples.md`](./examples.md) — concrete do/don't examples for visuals, copy, interactions, and assets.

## Brand position

Comet Castle is a boutique web studio: polished, playful, technically capable, and approachable.

Tagline: **Boutique web studio.**

## Visual language

- **Neobrutalist / toy-block feel:** bold shapes, chunky radius, hard offset shadows, and tactile pressed states.
- **Paper + primary triad:** cream and sand backgrounds with navy text and blue/red/yellow accents.
- **Playful motion:** animation should feel like building blocks, shelves, comets, confetti, and snap-together pieces.
- **Modern restraint:** playful does not mean noisy. Leave generous whitespace and keep each section's hero interaction focused.

## Palette

| Token    | Hex       | Use                                |
| -------- | --------- | ---------------------------------- |
| `cream`  | `#FCFBF7` | Page background                    |
| `sand`   | `#F4EDDE` | Alternate paper section background |
| `navy`   | `#142A52` | Body text and dark sections        |
| `blue`   | `#0E7FD4` | Primary accent and CTA             |
| `red`    | `#D80D46` | Secondary accent and emphasis      |
| `yellow` | `#FDB913` | Tertiary accent and highlight      |
| `green`  | `#1F8A5B` | Success states                     |

Source tokens live in `app/globals.css`.

## Typography

- Display: **Baloo 2** for rounded, toy-block headings.
- Body: **Hanken Grotesk** for readable marketing copy and UI labels.
- Keep headings short and punchy; let body copy explain.

## Interaction principles

- Interactions are progressive enhancements, not required to understand the page.
- Desktop-pointer toys can be playful; touch and reduced-motion paths must remain static and complete.
- Use hard shadows and pressed movement for controls instead of soft generic hover effects.
- Confetti is celebratory and decorative; keep it subtle and disabled under reduced motion.

## Voice and tone

- Clear, warm, and practical.
- Confident without buzzwords.
- Avoid vague AI language. The current positioning is “AI-assisted, never vibe-coded.”
- Prefer concrete outcomes: design, build, ship, host, secure, scale.

## Source of truth

- Design reference: `reference/mockup.html` and `reference/extracted.html`.
- Current implementation tokens: `app/globals.css`.
- Copy and portfolio data: `lib/content.ts`.
