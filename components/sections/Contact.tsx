import type { CSSProperties } from "react";
import { contact, site } from "@/lib/content";
import { Container } from "@/components/ui/Container";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { ScrollReveal } from "@/components/interactions/ScrollReveal";
import { SprinkleField } from "@/components/interactions/SprinkleField";
import { ContactForm } from "@/components/sections/ContactForm";

/**
 * Contact — the "Let's build something fun." section.
 *
 * Two-column layout (copy left, form card right) that stacks on mobile. The
 * interactive form lives in the `ContactForm` client component; this wrapper
 * stays a Server Component for the static copy + layout.
 */
export function Contact() {
  return (
    <section
      id="contact"
      className="relative scroll-mt-[70px] overflow-hidden py-24 md:py-32 lg:py-36"
    >
      <SprinkleField count={40} seed={33} />

      <Container className="relative z-10 grid grid-cols-1 items-center gap-14 lg:grid-cols-[0.92fr_1.08fr] lg:gap-16">
        {/* Left: copy + email */}
        <ScrollReveal className="order-2 lg:order-1">
          <div>
            <SectionLabel accent="red">{contact.eyebrow}</SectionLabel>
            <h2 className="mt-4 font-display text-5xl font-extrabold leading-[0.96] tracking-tight text-navy md:text-[66px]">
              {contact.heading[0]}
              <br />
              {contact.heading[1]}
            </h2>
            <p className="mt-4 max-w-[430px] font-body text-lg text-muted md:text-xl">
              {contact.lede}
            </p>

            <div
              // Hero-word collider (see useTossPhysics): the dark "Prefer email?" card.
              data-toss-collider
              className="mt-8 max-w-[430px] rotate-[-1.5deg] rounded-[22px] bg-navy p-5 text-left shadow-[0_10px_0_var(--color-navy-shadow)] md:p-6"
            >
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-cream/80">
                  {contact.emailCard.eyebrow}
                </span>
              </div>

              <a
                href={`mailto:${site.email}`}
                className="brick sm mt-4 flex cursor-pointer items-center justify-between gap-4 rounded-[16px] bg-cream px-4 py-3 font-display text-lg font-extrabold text-navy no-underline"
                style={{ "--sh": "var(--color-cream-shadow)" } as CSSProperties}
                data-confetti
              >
                <span>
                  <span className="block font-body text-xs font-bold uppercase tracking-[0.12em] text-red">
                    {contact.emailCard.label}
                  </span>
                  {site.email}
                </span>
                <span
                  aria-hidden="true"
                  className="rounded-full bg-blue px-2.5 py-1 text-xl leading-none text-white shadow-[0_3px_0_var(--color-blue-shadow)]"
                >
                  →
                </span>
              </a>
            </div>
          </div>
        </ScrollReveal>

        {/* Right: the form card (interactive client component inside). */}
        <ScrollReveal delay={0.1} className="order-1 lg:order-2">
          <div
            // Hero-word collider (see useTossPhysics): the white form card outline.
            data-toss-collider
            className="relative rounded-[28px] bg-white p-6 pt-8 shadow-[0_16px_0_#e6e1d6,0_34px_52px_-24px_rgba(0,0,0,0.24)] md:p-8 md:pt-10"
          >
            <span className="absolute -bottom-5 -right-3 inline-block rotate-[-3deg] rounded-[11px] bg-yellow px-4 py-2 font-body text-[13px] font-bold text-navy shadow-[0_4px_0_var(--color-yellow-shadow)] md:-right-4">
              ⚡ {contact.badge}
            </span>
            <ContactForm />
          </div>
        </ScrollReveal>
      </Container>
    </section>
  );
}
