import type { Metadata, Viewport } from "next";
import { Baloo_2, Hanken_Grotesk } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { ConfettiBurst } from "@/components/interactions/ConfettiBurst";
import { HashNavFix } from "@/components/interactions/HashNavFix";
import { site } from "@/lib/content";
import "./globals.css";

/**
 * Display font — Baloo 2 (700/800). Headings, wordmark, buttons.
 * Exposed as the `--font-baloo` CSS variable, mapped to `font-display`
 * via the @theme tokens in globals.css.
 */
const baloo = Baloo_2({
  subsets: ["latin"],
  weight: ["700", "800"],
  variable: "--font-baloo",
  display: "swap",
});

/**
 * Body font — Hanken Grotesk (500/600/700). Paragraphs, labels.
 * Exposed as `--font-hanken`, mapped to `font-body`.
 */
const hanken = Hanken_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-hanken",
  display: "swap",
});

const DESCRIPTION =
  "Comet Castle is a boutique web studio. We design, build, and run unique, eye-catching sites on modern platforms.";

/** Shared card art. Served as a pre-rendered flat PNG from /public (see #20):
 *  the dynamic next/og route rendered correctly in dev but didn't produce a
 *  usable image in practice for social scrapers, so we ship a static file. */
const OG_IMAGE = {
  url: "/og.png",
  width: 1200,
  height: 630,
  alt: "Comet Castle — Boutique web studio.",
};

/** Site-wide metadata. */
export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "Comet Castle — Boutique web studio.",
    template: "%s — Comet Castle",
  },
  description: DESCRIPTION,
  applicationName: site.name,
  authors: [{ name: site.name }],
  keywords: [
    "web design",
    "web development",
    "Next.js",
    "WordPress",
    "React",
    "boutique web studio",
    "Comet Castle",
  ],
  openGraph: {
    title: "Comet Castle — Boutique web studio.",
    description: DESCRIPTION,
    url: site.url,
    siteName: site.name,
    locale: "en_CA",
    type: "website",
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "Comet Castle — Boutique web studio.",
    description: DESCRIPTION,
    images: [OG_IMAGE],
  },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true } },
  alternates: { canonical: "/" },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  manifest: "/site.webmanifest",
};

/** Theme colour + colour scheme (Next 16 expects this in a `viewport` export). */
export const viewport: Viewport = {
  themeColor: "#142A52",
  colorScheme: "light",
};

/** Structured data for rich results (ProfessionalService). */
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: site.name,
  description: DESCRIPTION,
  url: site.url,
  email: site.email,
  slogan: "Boutique web studio.",
  areaServed: "CA",
};

/**
 * Root layout. Applies both font CSS variables to <html> so the @theme
 * font tokens resolve everywhere. Includes a skip link, JSON-LD, and the
 * global confetti behaviour.
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${baloo.variable} ${hanken.variable}`}>
      <body>
        {/* Structured data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />

        {/* Skip link for keyboard users */}
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-navy focus:px-4 focus:py-2 focus:font-display focus:font-bold focus:text-cream"
        >
          Skip to content
        </a>

        {children}

        {/* Global, desktop-pointer-only click celebration. Renders nothing. */}
        <ConfettiBurst />

        {/* Makes re-clicking a same-hash nav link scroll again. Renders nothing. */}
        <HashNavFix />

        {/* Vercel Web Analytics + Speed Insights (production, on Vercel). */}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
