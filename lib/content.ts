/**
 * ⭐ SINGLE SOURCE OF TRUTH for all site copy + data.
 *
 * Copy is PROVISIONAL — edit freely here; components render automatically.
 * Undecided strings are marked with `// TODO(copy)` so they're easy to find and
 * finalize later (see AGENTS §3 "Copy is provisional").
 *
 * Adding a portfolio project = add ONE object to `projects` (AGENTS §3
 * "Projects registry"). The carousel, grid, dots, and auto-advance all derive
 * from that array.
 */

export type ProjectAccent = "blue" | "red" | "yellow";

export interface Project {
  /** Stable kebab-case id (React key + carousel index). */
  id: string;
  /** Display name (browser caption + grid card). */
  name: string;
  /** Tech badge label, e.g. "WordPress" | "React" | "Next.js". */
  tech: string;
  /** Live URL, no protocol (e.g. "adrianbradley.ca"). */
  url: string;
  /** Brand triad accent — drives the splash wall + traffic-light colours. */
  accent: ProjectAccent;
  /** Optional one-liner for the grid card. */
  tagline?: string;
}

/** Brand + contact (canonical domain used for OG / sitemap). */
export const site = {
  name: "Comet Castle",
  email: "hello@cometcastle.ca",
  domain: "cometcastle.ca",
  url: "https://cometcastle.ca",
} as const;

/** Top-nav links (anchors on this one-pager). */
export const nav = [
  { label: "Work", href: "#work" },
  { label: "Start a project", href: "#contact" },
] as const;

/**
 * Portfolio registry — data-driven.
 * ➕ To add a site: copy one entry, edit the fields, save. Done.
 */
export const projects: Project[] = [
  { id: "concept-wraps", name: "Concept Wraps", tech: "WordPress", url: "conceptwraps.ca", accent: "blue" },
  { id: "3d-vector", name: "3D Vector", tech: "WordPress", url: "3dvector.store", accent: "red" },
  { id: "adrian-bradley", name: "adrianbradley.ca", tech: "React", url: "adrianbradley.ca", accent: "yellow" },
];

// ----------------------------------------------------------------------------
// Copy below is PROVISIONAL (TODO(copy)). Finalize wording here only.
// ----------------------------------------------------------------------------

export const hero = {
  eyebrow: "Boutique web studio",
  words: ["Websites", "built", "brick", "by", "brick."],
  lede: "Unique, eye-catching sites on modern platforms. We design, build & keep them running — you focus on the business.",
} as const;

export const ticker = ["Design", "Build", "Ship", "Host", "Secure", "Scale"] as const;

export const footer = {
  tagline: "Boutique websites, built to stand out.",
  copyright: `© ${new Date().getFullYear()} Comet Castle`,
} as const;
