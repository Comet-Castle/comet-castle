import { projects, work, type ProjectAccent } from "@/lib/content";
import { BrowserFrame } from "@/components/ui/BrowserFrame";
import { Container } from "@/components/ui/Container";
import { SectionLabel } from "@/components/ui/SectionLabel";

/** Accent → diagonal-stripe "placeholder screenshot" background (per mockup). */
const ACCENT_BG: Record<ProjectAccent, string> = {
  blue: "bg-[repeating-linear-gradient(45deg,#e7edf5_0_15px,#f2f6fa_15px_30px)]",
  red: "bg-[repeating-linear-gradient(45deg,#f5e8ec_0_15px,#faf2f4_15px_30px)]",
  yellow: "bg-[repeating-linear-gradient(45deg,#f6efdc_0_15px,#fbf6ea_15px_30px)]",
};

/** Accent → faded mono label colour. */
const ACCENT_INK: Record<ProjectAccent, string> = {
  blue: "text-[#a9b6c6]",
  red: "text-[#d3a9b6]",
  yellow: "text-[#c9b078]",
};

/** Accent → tech-badge fill. */
const ACCENT_BADGE: Record<ProjectAccent, string> = {
  blue: "bg-blue text-white",
  red: "bg-red text-white",
  yellow: "bg-yellow text-navy",
};

/**
 * Work — the portfolio section.
 *
 * Sand background, heading "Swipe the shelf.", and a responsive grid of
 * `BrowserFrame` project cards (the mobile/no-JS fallback). Phase 2 replaces
 * this with the animated splash carousel on desktop pointer devices.
 */
export function Work() {
  return (
    <section id="work" className="relative scroll-mt-20 bg-sand pb-20 pt-16 md:pb-24 md:pt-20">
      <Container>
        <div className="mx-auto max-w-[560px] text-center">
          <SectionLabel accent="blue">{work.eyebrow}</SectionLabel>
          <h2 className="mt-3 font-display text-4xl font-extrabold leading-none tracking-tight text-navy md:text-[58px]">
            {work.heading}
          </h2>
          <p className="mx-auto mt-2 max-w-md font-body text-lg text-muted">
            {work.lede}
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((p) => (
            <BrowserFrame key={p.id} url={p.url}>
              <div
                className={`relative flex h-48 items-center justify-center sm:h-56 ${ACCENT_BG[p.accent]}`}
              >
                <span
                  className={`font-mono text-[13px] font-semibold ${ACCENT_INK[p.accent]}`}
                >
                  ◇ {p.name.toLowerCase()}
                </span>
                {/* Caption pill — project name + tech badge */}
                <div className="absolute bottom-4 left-4 flex items-center gap-3 rounded-[14px] bg-white px-4 py-2 shadow-[0_6px_18px_rgba(0,0,0,0.14)]">
                  <span className="font-display text-lg font-extrabold text-navy">
                    {p.name}
                  </span>
                  <span
                    className={`rounded-lg px-2.5 py-1 font-body text-[11px] font-bold ${ACCENT_BADGE[p.accent]}`}
                  >
                    {p.tech}
                  </span>
                </div>
              </div>
            </BrowserFrame>
          ))}
        </div>
      </Container>
    </section>
  );
}
