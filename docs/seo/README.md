# SEO practices

## Purpose

Keep Comet Castle discoverable, shareable, and technically clean as the launched site evolves.

## Current site scope

Comet Castle is currently a single-page marketing site at:

```txt
https://cometcastle.ca
```

The root page is the primary SEO surface. If new public pages are added later, update metadata, sitemap, internal links, and this document.

## Baseline requirements

- Canonical production URL: `https://cometcastle.ca`.
- Every public page needs a descriptive title and meta description.
- Keep Open Graph and Twitter metadata aligned with the page's current positioning.
- Maintain `app/sitemap.ts` and `app/robots.ts` when routes change.
- Use semantic landmarks and heading order; accessibility and SEO reinforce each other.
- Keep important copy as real text in the DOM, not only inside images/canvas/animation layers.

## Positioning and target language

Use natural, specific phrases that match what prospective clients may search for. Do not force all of these into one paragraph; use them where they fit the content.

Primary positioning:

- Boutique web studio.
- Web design and development.
- Websites built brick by brick.
- Practical, polished websites for small businesses and independent brands.

Service language:

- Web design.
- Web development.
- WordPress websites.
- React websites.
- Website hosting.
- Website maintenance.
- Website security.
- Website performance.
- Contact forms and business websites.

Local / regional language:

- Canada.
- Canadian web studio.
- If a specific service area becomes important, add it intentionally in copy and metadata rather than guessing.

Avoid:

- Keyword stuffing.
- Generic “digital transformation” phrasing.
- Claims the business cannot prove.
- Location keywords for places Comet Castle does not actually serve or want to target.

## Content guidance

- Keep portfolio names, URLs, and tech labels accurate in `lib/content.ts`.
- Use concrete outcomes and services instead of vague buzzwords.
- Add alt text for meaningful images.
- Decorative art should use empty alt text or be hidden from assistive tech.
- Keep headings readable without relying on animation state.
- When adding case studies later, include the project name, business type, tech, result, and live URL where appropriate.

## Metadata guidance

For every public page:

- Title should include the page purpose and `Comet Castle` where useful.
- Description should be human-readable and specific; keep it roughly search-result length.
- Canonical URL should point to the production URL.
- Open Graph title/description should match the current page promise.
- Social preview image should reflect the current brand; see [`brand/examples.md`](../brand/examples.md#social-preview-images).

## Structured data

Use JSON-LD for business identity where appropriate:

- `Organization`.
- `ProfessionalService`.
- Website URL.
- Contact email.
- Same-as links if social profiles are added later.

Keep structured data factual. Do not add ratings, reviews, locations, or services that are not represented on the site.

## Link and portfolio hygiene

At least quarterly, check that:

- Portfolio links still resolve.
- External links do not redirect to unexpected destinations.
- Contact email is still correct.
- Social preview image still matches the live brand.
- Sitemap and robots routes respond.

## Update checklist

Run this when copy, routing, portfolio entries, or launch-critical visuals change:

- `npm run check` succeeds.
- `/sitemap.xml` includes all public routes.
- `/robots.txt` references the sitemap.
- Canonical URL is correct.
- Open Graph and Twitter preview data match the updated copy.
- Social preview image exists and is on-brand.
- Lighthouse SEO score is 95+.
- Shared previews render correctly in common link unfurlers.
- Important content is visible in the DOM without needing interaction.
