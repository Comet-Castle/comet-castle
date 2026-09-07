# Component architecture

## Purpose

Define where code belongs and how to extend the page without creating tangled components.

## Directory responsibilities

- `app/` — route files, layouts, metadata, API routes, sitemap, robots, and global CSS.
- `components/layout/` — persistent page chrome such as header and footer.
- `components/sections/` — page-level sections that own layout and compose smaller pieces.
- `components/interactions/` — client-only interactive islands such as carousels, physics, reveals, and confetti.
- `components/ui/` — reusable presentational primitives such as `Brick`, labels, frames, and controls.
- `lib/` — content, constants, validation, server utilities, and reusable hooks.

## Server and client components

- Keep sections and layout components as Server Components by default.
- Add `'use client'` only for components that need state, effects, browser APIs, Motion, or direct interaction.
- Isolate expensive interactive code behind small client islands so the static page stays fast.

## Data flow

- Read copy and project data from `lib/content.ts`.
- Read design constants, timings, and reusable animation numbers from `lib/constants.ts`.
- Pass only the data a component needs. Avoid components importing unrelated content blocks.

## Reusable primitives

- Use the shared `Brick` pattern for hard offset shadows and pressed/hover movement.
- Do not reimplement brick shadow math in one-off buttons or cards.
- Add a primitive when the same visual behavior appears in two or more places.

## Adding portfolio projects

Add one object to the `projects` array in `lib/content.ts`. Components should continue to map over the array for carousel slides, dots, cards, badges, and URL pills.
