import Image from "next/image";
import { footer, site } from "@/lib/content";
import { Container } from "@/components/ui/Container";

/**
 * SiteFooter — the closing strip: wordmark, tagline, and copyright.
 * Cream background, wraps gracefully on narrow screens.
 *
 * Renders plainly (no scroll-reveal): being the last element on the page, it
 * can sit just outside a scroll-triggered IntersectionObserver's shrunk
 * bottom margin at max scroll and never reveal — not worth the fragility.
 */
export function SiteFooter() {
  return (
    <footer className="bg-cream">
      <Container className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 py-8 text-center sm:justify-between">
        <Image
          src="/brand/logo/comet-castle-short-colour-light.svg"
          alt={site.name}
          width={221}
          height={62}
          className="h-8 w-auto"
        />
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
