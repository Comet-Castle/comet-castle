import Image from "next/image";

export interface BrandLogoProps {
  /** Extra classes for the fixed-ratio logo wrapper. */
  className?: string;
}

/**
 * BrandLogo — full Comet Castle SVG logo rendered at a crisp fixed ratio.
 */
export function BrandLogo({ className = "" }: BrandLogoProps) {
  return (
    <span className={`relative block aspect-[281/102] ${className}`}>
      <Image
        src="/brand/logo/comet-castle-full-colour-light.svg"
        alt="Comet Castle"
        width={281}
        height={102}
        priority
        unoptimized
        className="h-full w-full"
      />
    </span>
  );
}
