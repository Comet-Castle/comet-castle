# Coding practices

## Purpose

Keep implementation work consistent across the Next.js app, especially as the site grows.

## TypeScript

- Keep TypeScript strict and avoid `any`. Prefer `unknown` plus narrowing when inputs are not trusted.
- Use named exports for components and utilities. Default exports are reserved for Next.js files that require them.
- Put shared types close to their source of truth unless multiple features consume them.

## Copy and content

- All marketing copy and portfolio data lives in `lib/content.ts`.
- Do not add literal placeholder copy in components.
- If copy is undecided, add a clearly marked `// TODO(copy)` value in `lib/content.ts` and render that value.

## Accessibility

- Build semantic HTML first: landmarks, one `h1`, logical heading order, real links/buttons/forms.
- Keep visible `:focus-visible` states.
- Treat animation as progressive enhancement. Touch devices and `prefers-reduced-motion` need static, usable fallbacks.
- Decorative SVGs, confetti, and purely visual motion layers should be `aria-hidden`.

## Comments and documentation

- Add TSDoc to exported functions/components.
- Comment non-obvious math, animation timing, browser APIs, and security-sensitive behavior.
- Update docs when a pattern changes; do not rely on tribal knowledge.

## Review checklist

Before merging:

- `npm run format:check`
- `npm run lint`
- `npm run build`
- Keyboard-check any changed controls.
- Confirm changed copy came from `lib/content.ts`.
