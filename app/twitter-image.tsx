import { ImageResponse } from "next/og";
import OgImage, { size, contentType } from "./opengraph-image";

// Twitter card image — reuse the Open Graph artwork.
export const alt = "Comet Castle — Websites built brick by brick.";
export { size, contentType };
export const runtime = "nodejs";

export default function Image(): ImageResponse {
  return OgImage();
}
