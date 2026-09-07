# Content management

## Purpose

Define how marketing copy and portfolio data are edited without scattering content across components.

## Source of truth

All site copy lives in `lib/content.ts`, including:

- Brand strings and contact information.
- Navigation labels.
- Hero words and supporting copy.
- Section headings and blurbs.
- Ticker words.
- “How we build” blocks.
- Contact and footer text.
- Portfolio project data.

Do not hardcode marketing copy in JSX components.

## Provisional copy

Copy is allowed to be a work in progress, but it must still live in `lib/content.ts`.

If wording is undecided, add a clearly marked `// TODO(copy)` sentinel in `lib/content.ts` and render that value. Do not ship one-off placeholder strings inside components.

## Portfolio registry

The portfolio is data-driven. Add a new project by adding one object to the `projects` array in `lib/content.ts`:

```ts
export type Project = {
  id: string;
  name: string;
  tech: string;
  url: string;
  accent: "blue" | "red" | "yellow";
  tagline?: string;
};
```

Everything that renders projects should map over this array: carousel slides, dots, grid cards, URL pills, badges, and accent colors.

## Current project facts

- Production domain: `https://cometcastle.ca`.
- Contact email: `hello@cometcastle.ca`.
- Portfolio entries: `Concept Wraps`, `3D Vector`, and `adrianbradley.ca`.
- `Harbour & Co` and `Northlight` are not part of the current portfolio.
