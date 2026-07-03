import { ImageResponse } from "next/og";

export const alt = "Comet Castle";
export const size = { width: 180, height: 180 };
export const contentType = "image/png";
export const runtime = "nodejs";

/** Apple touch icon (file convention) — three brand bricks on navy. */
export default function Image() {
  const bricks = ["#0E7FD4", "#D80D46", "#FDB913"];
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#142A52",
          gap: 8,
        }}
      >
        {bricks.map((c) => (
          <div key={c} style={{ width: 34, height: 34, borderRadius: 8, background: c }} />
        ))}
      </div>
    ),
    { ...size },
  );
}
