import type { CSSProperties, ReactNode } from "react";
import { contact, site } from "@/lib/content";
import { Brick } from "@/components/ui/Brick";
import { Container } from "@/components/ui/Container";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { ScrollReveal } from "@/components/interactions/ScrollReveal";
import { SprinkleField } from "@/components/interactions/SprinkleField";

type FieldColor = "blue" | "red" | "yellow" | "navy";

/** Label-pill look per colour (face + readable text + hard shadow). */
const LABEL_FACE: Record<FieldColor, string> = {
  blue: "bg-blue text-white shadow-[0_3px_0_var(--color-blue-shadow)]",
  red: "bg-red text-white shadow-[0_3px_0_var(--color-red-shadow)]",
  yellow: "bg-yellow text-navy shadow-[0_3px_0_var(--color-yellow-shadow)]",
  navy: "bg-navy text-white shadow-[0_3px_0_var(--color-navy-shadow)]",
};

interface FieldLabelProps {
  color: FieldColor;
  htmlFor: string;
  /** Float animation timing (duration/delay) — overridden per field. */
  float?: CSSProperties;
  children: ReactNode;
}

/**
 * FieldLabel — the floating coloured pill that sits on a field's top border.
 * Rendered as a real <label> so it's both visible and accessible.
 */
function FieldLabel({ color, htmlFor, float, children }: FieldLabelProps) {
  return (
    <label
      htmlFor={htmlFor}
      style={float}
      className={`cc-floaty absolute -top-2.5 left-3.5 z-10 rounded-full px-2.5 py-1 font-body text-[11px] font-bold ${LABEL_FACE[color]}`}
    >
      {children}
    </label>
  );
}

/** Shared input styling: inset "paper" box with room for the floating label. */
const inputClass =
  "h-[50px] w-full rounded-[12px] border-2 border-[#ece7db] bg-[#faf8f2] px-3.5 font-body text-sm font-medium text-navy shadow-[inset_0_3px_6px_rgba(0,0,0,0.05)] placeholder:text-[#b7b2a6] focus:border-blue";

/**
 * Contact — the "Let's build something fun." section + lead-capture form.
 *
 * Two-column layout (text left, form right) that stacks on mobile. The form is
 * real and accessible (proper labels, field types, required) but NOT yet wired
 * to Mailgun — that arrives in Phase 4 (progressive enhancement via fetch).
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

        {/* Right: the form card */}
        <ScrollReveal delay={0.1}>
          <div className="rounded-[24px] bg-white p-6 shadow-[0_14px_0_#e6e1d6,0_30px_46px_-22px_rgba(0,0,0,0.22)] md:p-7">
            {/* Phase 4 wires this to /api/contact via fetch; plain POST for now. */}
            <form method="post" className="grid gap-5">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="relative">
                  <FieldLabel color="blue" htmlFor="name" float={{ animationDuration: "4.5s" }}>
                    {contact.fields.name.label}
                  </FieldLabel>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    required
                    placeholder={contact.fields.name.placeholder}
                    autoComplete={contact.fields.name.autoComplete}
                    className={inputClass}
                  />
                </div>
                <div className="relative">
                  <FieldLabel
                    color="red"
                    htmlFor="company"
                    float={{ animationDuration: "5.2s", animationDelay: "0.4s" }}
                  >
                    {contact.fields.company.label}
                  </FieldLabel>
                  <input
                    id="company"
                    name="company"
                    type="text"
                    placeholder={contact.fields.company.placeholder}
                    autoComplete={contact.fields.company.autoComplete}
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="relative">
                <FieldLabel
                  color="navy"
                  htmlFor="email"
                  float={{ animationDuration: "4.8s", animationDelay: "0.2s" }}
                >
                  {contact.fields.email.label}
                </FieldLabel>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  placeholder={contact.fields.email.placeholder}
                  autoComplete={contact.fields.email.autoComplete}
                  className={inputClass}
                />
              </div>

              <div className="relative">
                <FieldLabel
                  color="yellow"
                  htmlFor="message"
                  float={{ animationDuration: "5.5s", animationDelay: "0.6s" }}
                >
                  {contact.fields.message.label}
                </FieldLabel>
                <textarea
                  id="message"
                  name="message"
                  required
                  rows={3}
                  placeholder={contact.fields.message.placeholder}
                  className={`${inputClass} h-auto min-h-[88px] resize-y pt-4`}
                />
              </div>

              <Brick color="red" type="submit" className="w-full">
                {contact.submitLabel}
              </Brick>
            </form>
          </div>
        </ScrollReveal>
      </Container>
    </section>
  );
}
