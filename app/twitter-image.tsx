import { ImageResponse } from "next/og";
import OgImage, { size, contentType } from "./opengraph-image";

// Twitter card image — reuse the Open Graph artwork.
export const alt = "Comet Castle — Boutique web studio.";
export { size, contentType };
export const runtime = "nodejs";

export default function Image(): Promise<ImageResponse> {
  return OgImage();
}
