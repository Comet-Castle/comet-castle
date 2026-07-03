import type { Metadata } from "next";
import { Baloo_2, Hanken_Grotesk } from "next/font/google";
import { ConfettiBurst } from "@/components/interactions/ConfettiBurst";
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

/** Default metadata (extended per-section + OG in Phase 5). */
export const metadata: Metadata = {
  metadataBase: new URL("https://cometcastle.ca"),
  title: "Comet Castle — Websites built brick by brick.",
  description:
    "Comet Castle is a boutique web studio. We design, build, and run unique, eye-catching sites on modern platforms.",
};

/**
 * Root layout. Applies both font CSS variables to <html> so the @theme
 * font tokens resolve everywhere. Kept as a Server Component.
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${baloo.variable} ${hanken.variable}`}>
      <body>
        {children}
        {/* Global, desktop-pointer-only click celebration. Renders nothing. */}
        <ConfettiBurst />
      </body>
    </html>
  );
}
