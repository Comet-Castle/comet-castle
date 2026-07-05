import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { COLORS } from "@/lib/constants";

export const alt = "Comet Castle — Boutique web studio.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const runtime = "nodejs";

/** Reads the real brand logo SVG from /public and inlines it as a data URI
 *  (Satori renders <img> but can't resolve site-relative paths at build time). */
async function loadLogoDataUri() {
  const svg = await readFile(
    join(process.cwd(), "public/brand/logo/comet-castle-full-colour-light.svg"),
    "utf8",
  );
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

/** Same deterministic PRNG as `SprinkleField` so the OG art reuses the site's
 *  exact floating-pill look (seeded — stable across requests, no flicker). */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SPRINKLE_COLORS = [COLORS.blue, COLORS.red, COLORS.yellow];

interface Sprinkle {
  left: number;
  top: number;
  w: number;
  h: number;
  rotate: number;
  opacity: number;
  color: string;
}

function makeSprinkles(count: number, seed: number): Sprinkle[] {
  const rand = mulberry32(seed);
  return Array.from({ length: count }, (_, i) => ({
    left: +(rand() * 100).toFixed(1),
    top: +(rand() * 100).toFixed(1),
    w: 12 + rand() * 16,
    h: 6 + rand() * 3,
    rotate: Math.round(rand() * 180 - 90),
    opacity: +(0.12 + rand() * 0.12).toFixed(3),
    color: SPRINKLE_COLORS[i % SPRINKLE_COLORS.length],
  }));
}

/**
 * Dynamic Open Graph image (file convention — auto-wired into og:image).
 * Reuses the real brand mark and the same seeded sprinkle-field pattern as
 * the Hero section, on the cream paper background, so shared links look like
 * the site instead of a generic placeholder. Satori (next/og) requires every
 * div with more than one child to be an explicit flex container, and can't
 * apply CSS animation — the sprinkles are rendered as a static frame.
 */
export default async function Image() {
  const logo = await loadLogoDataUri();
  const sprinkles = makeSprinkles(46, 11);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          alignItems: "center",
          justifyContent: "center",
          background: COLORS.cream,
        }}
      >
        {sprinkles.map((s, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              display: "flex",
              left: `${s.left}%`,
              top: `${s.top}%`,
              width: s.w,
              height: s.h,
              borderRadius: 99,
              background: s.color,
              opacity: s.opacity,
              transform: `rotate(${s.rotate}deg)`,
            }}
          />
        ))}

        {/* eslint-disable-next-line @next/next/no-img-element -- Satori needs a plain <img>, not next/image */}
        <img src={logo} width={702} height={255} alt="" />
      </div>
    ),
    { ...size },
  );
}
