import type { Metadata } from "next";
import Link from "next/link";
import { Brick } from "@/components/ui/Brick";
import { SectionLabel } from "@/components/ui/SectionLabel";

export const metadata: Metadata = {
  title: "Page not found",
  description: "This page drifted off like a comet. Let's get you back to Comet Castle.",
  robots: { index: false, follow: false },
};

/**
 * Branded 404 page. Kept lightweight (no client interactions) so it's fast and
 * works without JS.
 */
export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col items-center justify-center gap-6 px-6 py-24 text-center">
      <SectionLabel accent="red">Lost in space</SectionLabel>
      <h1 className="font-display text-7xl font-extrabold tracking-tight text-navy sm:text-8xl">
        404
      </h1>
      <p className="max-w-sm font-body text-lg text-muted">
        This page drifted off like a comet. Let&rsquo;s get you back to solid ground.
      </p>
      <Brick color="blue" href="/">
        Back to Comet Castle
      </Brick>
      <Link
        href="/#contact"
        className="font-body text-sm font-bold text-blue no-underline hover:underline"
      >
        or start a project →
      </Link>
    </main>
  );
}
