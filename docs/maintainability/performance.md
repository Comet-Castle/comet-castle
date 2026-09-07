# Performance

## Purpose

Keep the marketing site fast despite playful interactive islands.

## Budget

Target Lighthouse scores of 95+ for Performance, Accessibility, Best Practices, and SEO.

## Principles

- Keep the page mostly static. `/api/contact` should remain the only dynamic route unless a new requirement justifies more.
- Use Server Components by default and isolate browser-only behavior into small client components.
- Lazy-mount heavy interactions where possible.
- Do not import server-only code into client components.
- Use `next/image` for raster images.
- Prefer SVG or CSS for decorative shapes.
- Use `next/font` for self-hosted, optimized fonts.
- Keep Motion, Matter.js, and confetti scoped to the components that need them.

## Review checklist

- `npm run build` succeeds.
- Static routes remain statically prerendered where expected.
- New images have explicit sizing and appropriate loading behavior.
- New interactive code is not promoted to an entire section unless required.
- Run Lighthouse before launch or after major visual/interaction changes.
