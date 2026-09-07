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
  /** Optional screenshot path in /public (e.g. "/projects/x.jpg"). When absent
   *  the carousel shows the CSS-gradient placeholder. Regenerate via
   *  scripts/capture-screenshots.mjs. */
  image?: string;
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
  {
    id: "concept-wraps",
    name: "Concept Wraps",
    tech: "WordPress",
    url: "conceptwraps.ca",
    accent: "blue",
    image: "/projects/concept-wraps.jpg",
  },
  {
    id: "3d-vector",
    name: "3D Vector",
    tech: "WordPress",
    url: "3dvector.com",
    accent: "red",
    image: "/projects/3d-vector.jpg",
  },
  {
    id: "adrian-bradley",
    name: "adrianbradley.ca",
    tech: "React",
    url: "adrianbradley.ca",
    accent: "yellow",
    image: "/projects/adrian-bradley.jpg",
  },
];

/** Hero. `words` are the individually-tossable heading tokens (Phase 3). */
export const hero = {
  eyebrow: "Boutique web studio",
  words: ["Websites", "that", "stand", "out", "online."],
  lede: "Unique, eye-catching sites on modern platforms. We design, build, and keep them running so you can focus on the business.",
  primaryCta: { label: "Start a project →", href: "#contact" },
  secondaryCta: { label: "See our work", href: "#work" },
  tossHint: "grab the words & give them a toss",
} as const;

/** Work section. */
export const work = {
  eyebrow: "Selected work",
  heading: "Sites we’ve launched.",
  lede: "A look at custom client sites shaped around each brand, each audience, and each business goal.",
  previewBadge: {
    eyebrow: "Just a snapshot",
    cta: "visit the real thing",
  },
} as const;

/** Ticker ribbon words (repeated + scrolled in the marquee). */
export const ticker = ["Design", "Build", "Deploy", "Host", "Secure", "Scale"] as const;

/** Colours used by the "How we build" blocks (one-off section palette). */
export type BuildBlockColor =
  | "ink" // AI-Assisted (darkest navy)
  | "cream" // You / Domains
  | "blue" // Next.js
  | "yellow" // WordPress
  | "red" // React
  | "navyLight"; // Hosting

export interface BuildBlock {
  id: string;
  title: string;
  subtitle: string;
  color: BuildBlockColor;
}

/** How-we-build section. */
export const howWeBuild = {
  eyebrow: "How we build",
  heading: "Built with the right mix.",
  // lede is composed: prefix + <highlight> + suffix (lets us bold the middle).
  ledePrefix:
    "A practical mix of platforms, hosting, and support. Every site is built by",
  ledeHighlight: "real web engineers",
  ledeSuffix: "using AI-assisted workflows and careful human review.",
  hint: "drag the pieces — shape the plan",
  blocks: [
    { id: "ai", title: "AI Tools", subtitle: "Human led", color: "ink" },
    { id: "you", title: "Client", subtitle: "Your vision", color: "cream" },
    { id: "nextjs", title: "Next.js", subtitle: "Modern speed", color: "blue" },
    {
      id: "wordpress",
      title: "WordPress",
      subtitle: "Familiar & flexible",
      color: "yellow",
    },
    { id: "react", title: "React", subtitle: "App-fast & slick", color: "red" },
    { id: "hosting", title: "Hosting", subtitle: "Always on", color: "navyLight" },
    { id: "domains", title: "Domains", subtitle: "Sorted for you", color: "cream" },
  ] as const satisfies readonly BuildBlock[],
} as const;

/** Contact section + form field copy. */
export const contact = {
  eyebrow: "Connect",
  heading: ["Let's build", "something fun."],
  lede: "Tell us about the project. We reply within a day — no pitch decks, no runaround.",
  badge: "replies within 24h",
  emailCard: {
    eyebrow: "Prefer email?",
    label: "Write us directly",
  },
  fields: {
    name: { label: "Name", placeholder: "John Doe", autoComplete: "name" },
    company: { label: "Company", placeholder: "ACME Ltd", autoComplete: "organization" },
    email: { label: "Email", placeholder: "you@domain.com", autoComplete: "email" },
    message: {
      label: "What are we building?",
      placeholder: "A few words about the idea…",
    },
  },
  submitLabel: "Send it → ✦",
} as const;

/** Footer. */
export const footer = {
  tagline: "Boutique web studio.",
  copyright: `© ${new Date().getFullYear()} Comet Castle`,
} as const;
