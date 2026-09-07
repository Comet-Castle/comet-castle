# Accessibility

## Purpose

Keep Comet Castle usable and understandable for everyone, especially because the site is animation- and interaction-heavy.

## Philosophy

Accessibility is the baseline, not a final pass. Semantic content must render first; animation and playful interactions are progressive enhancements.

The page should remain complete when JavaScript, fine pointer input, or motion is unavailable.

## Motion and interaction

- Semantic content — including the `<h1>`, the “how we build” blocks, and all copy — stays in the DOM and remains SEO/assistive-technology readable.
- Motion should apply transforms and visual effects; it should not remove required content.
- Free-drag toys activate only on desktop pointer devices with motion allowed.
- On touch devices and under `prefers-reduced-motion`, free-drag toys are disabled and the static fallback is the intended experience.
- On touch devices, hide interaction invitations such as “grab the words & toss them”, “drag me — snap us together”, and “Rebuild the hero”. Do not invite users to use disabled interactions.
- Confetti is decorative, `aria-hidden`, and disabled under reduced motion.

## Keyboard

- Real controls must be keyboard-operable: nav links, carousel controls/dots, form fields, submit buttons, and CTAs.
- Keep visible focus rings. Never remove `:focus-visible` outlines without replacing them with an equally visible style.
- Free-drag toys are not keyboard-focusable. Static content is the accessible baseline for those decorative interactions.

## Semantics

- Use real landmarks: `<header>`, `<nav>`, `<main>`, `<section>`, and `<footer>`.
- Use real `<form>`, `<button>`, and `<a>` elements.
- Keep one `<h1>` and logical heading order.
- Label every form control.
- Give carousel regions accessible names and live status where slide changes need to be announced.

## Contrast

- Cream/navy and muted text combinations should meet WCAG AA.
- Re-check contrast whenever token values or background colors change.

## Review checklist

- Keyboard through changed UI.
- Test with `prefers-reduced-motion` enabled.
- Check touch-sized viewport behavior.
- Confirm decorative effects are hidden from assistive tech.
- Run Lighthouse or axe for changed pages when possible.
