# Brand examples

## Purpose

Provide concrete examples that keep Comet Castle visually and verbally consistent as new sections, pages, and assets are added.

## Visual examples

### Buttons and calls to action

Use chunky rounded controls with hard offset shadows.

Good:

```txt
[ Start a project ]  ← blue fill, navy text/cream text as appropriate, hard blue-shadow offset
```

Avoid:

```txt
[ Learn More ]       ← thin border, soft blur shadow, generic SaaS styling
```

Guidance:

- Use the shared `Brick` primitive for CTA/button styling.
- Prefer direct CTA labels: “Start a project”, “See the work”, “Send the note”.
- Avoid subtle ghost buttons unless they still feel tactile and on-brand.

### Cards and panels

Good cards should feel like stacked toy blocks or paper cutouts:

- Cream or sand surface.
- Navy text.
- Thick border or strong separation.
- Hard offset shadow.
- Rounded corners.
- One clear accent color.

Avoid:

- Soft glassmorphism.
- Heavy gradients.
- Drop shadows with blur as the main depth cue.
- Lots of muted grayscale UI with no toy-block personality.

### Color usage

Use the brand triad intentionally:

- **Blue**: primary CTA, key interactive emphasis.
- **Red**: punchy emphasis, selected words, energetic accents.
- **Yellow**: highlights, ticker/ribbon energy, playful supporting accents.
- **Green**: success only, especially form submission or confirmed state.

Avoid adding a fourth accent unless there is a strong reason and a matching token is added to `app/globals.css`.

### Layout rhythm

Good:

- Big expressive headings.
- Short supporting paragraphs.
- Generous whitespace.
- A single hero interaction per section.

Avoid:

- Dense dashboards.
- Long prose blocks inside decorative cards.
- Multiple competing animations in the same viewport.

## Copy examples

### Voice

Comet Castle should sound warm, capable, and plainspoken.

Good:

```txt
Websites built brick by brick.
```

```txt
Design, build, ship, host, secure, scale.
```

```txt
AI-assisted, never vibe-coded.
```

Avoid:

```txt
We leverage cutting-edge digital transformation solutions.
```

```txt
Unlock your brand’s limitless online potential.
```

```txt
Revolutionary AI-powered web experiences for the modern era.
```

### CTA labels

Good:

- Start a project
- See the work
- Send the note
- Say hello

Avoid:

- Submit
- Learn more
- Click here
- Get started today!!!

### Service language

Good service language is concrete:

- Web design
- Web development
- Hosting
- Maintenance
- Security
- Performance
- WordPress and React builds

Avoid vague service language:

- Digital solutions
- Online experiences
- Growth systems
- Innovation stack

## Interaction examples

### Good interaction fit

- A tossed word that still leaves readable heading text in the DOM.
- A carousel transition that reinforces the toy-block/paint-wall style.
- A small confetti burst after a satisfying click.
- Blocks that snap together like a playful building system.

### Poor interaction fit

- Animation that blocks reading content.
- An effect that only works on touch but has no fallback.
- Continuous motion with no reduced-motion path.
- Decorative interaction cues shown on devices where the interaction is disabled.

## Asset examples

### Portfolio screenshots

When replacing placeholder visuals with real screenshots:

- Use clean, current screenshots.
- Crop consistently across projects.
- Place screenshots inside the existing browser-frame treatment.
- Keep project names, tech labels, and URLs sourced from `lib/content.ts`.

### Social preview images

Open Graph images should feel like the site:

- Cream or navy base.
- Large Baloo-style headline.
- Blue/red/yellow blocks or comet details.
- Clear `Comet Castle` wordmark.
- Minimal text; readable at small preview sizes.

## Quick consistency checklist

Before shipping a visual or copy change:

- Does it still feel neobrutalist / toy-block?
- Are colors from the existing token set?
- Are CTA labels direct and human?
- Is copy stored in `lib/content.ts`?
- Does motion have a reduced-motion and touch-safe fallback?
- Is there one clear focal idea in the section?
