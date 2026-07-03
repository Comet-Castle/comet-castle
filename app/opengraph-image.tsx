import { ImageResponse } from "next/og";
import { COLORS } from "@/lib/constants";

export const alt = "Comet Castle — Websites built brick by brick.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const runtime = "nodejs";

/**
 * Dynamic Open Graph image (file convention — auto-wired into og:image).
 * Renders the brand: three toy-block "bricks" + the two-tone wordmark and
 * tagline on the cream paper background. Satori (next/og) requires every div
 * with more than one child to be a flex container.
 */
export default function Image() {
  const bricks = [COLORS.blue, COLORS.red, COLORS.yellow];
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: COLORS.cream,
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", gap: 18 }}>
          {bricks.map((c) => (
            <div
              key={c}
              style={{
                width: 92,
                height: 92,
                borderRadius: 22,
                background: c,
                boxShadow: "0 8px 0 rgba(20,42,82,0.12)",
              }}
            />
          ))}
        </div>

        <div
          style={{
            display: "flex",
            marginTop: 44,
            fontSize: 92,
            fontWeight: 800,
            letterSpacing: -1,
          }}
        >
          <span style={{ color: COLORS.blue }}>COMET&nbsp;</span>
          <span style={{ color: COLORS.red }}>CASTLE</span>
        </div>

        <div style={{ display: "flex", fontSize: 36, color: "#5f5a4f", marginTop: 14 }}>
          Websites built brick by brick.
        </div>
      </div>
    ),
    { ...size },
  );
}
