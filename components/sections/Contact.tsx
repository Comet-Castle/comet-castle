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
      className="relative scroll-mt-[70px] overflow-hidden pb-16 pt-20 md:pb-20 md:pt-24"
    >
      <SprinkleField count={40} seed={33} />

      <Container className="relative z-10 grid grid-cols-1 items-center gap-12 lg:grid-cols-[0.95fr_1.05fr]">
        {/* Left: copy + email */}
        <ScrollReveal>
          <div>
            <SectionLabel accent="red">{contact.eyebrow}</SectionLabel>
            <h2 className="mt-3 font-display text-5xl font-extrabold leading-[0.96] tracking-tight text-navy md:text-[60px]">
              {contact.heading[0]}
              <br />
              {contact.heading[1]}
            </h2>
            <p className="mt-2 max-w-[380px] font-body text-lg text-muted">
              {contact.lede}
            </p>

            {/* "replies within 24h" badge (decorative, not interactive) */}
            <span className="mt-5 inline-block rotate-[-3deg] rounded-[11px] bg-yellow px-4 py-2 font-body text-[13px] font-bold text-navy shadow-[0_4px_0_var(--color-yellow-shadow)]">
              ⚡ {contact.badge}
            </span>

            <div className="mt-6">
              <a
                href={`mailto:${site.email}`}
                className="font-body text-base font-bold text-blue no-underline hover:underline"
              >
                {site.email}
              </a>
            </div>
          </div>
        </ScrollReveal>

        {/* Right: the form card (interactive client component inside). */}
        <ScrollReveal delay={0.1}>
          <div className="rounded-[24px] bg-white p-6 shadow-[0_14px_0_#e6e1d6,0_30px_46px_-22px_rgba(0,0,0,0.22)] md:p-7">
            <ContactForm />
          </div>
        </ScrollReveal>
      </Container>
    </section>
  );
}
