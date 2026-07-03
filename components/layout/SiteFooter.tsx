import { footer } from "@/lib/content";
import { Container } from "@/components/ui/Container";

/**
 * SiteFooter — the closing strip: wordmark, tagline, and copyright.
 * Cream background, wraps gracefully on narrow screens.
 */
export function SiteFooter() {
  return (
    <footer className="bg-cream">
      <Container className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 py-8 text-center sm:justify-between">
        <span className="font-display text-base font-extrabold leading-[0.82]">
          <span className="text-blue">COMET</span> <span className="text-red">CASTLE</span>
        </span>
        <span className="font-body text-[13px] font-medium text-[#5f5a4f]">
          {footer.tagline}
        </span>
        <span className="font-body text-[13px] font-medium text-[#6b665b]">
          {footer.copyright}
        </span>
      </Container>
    </footer>
  );
}
