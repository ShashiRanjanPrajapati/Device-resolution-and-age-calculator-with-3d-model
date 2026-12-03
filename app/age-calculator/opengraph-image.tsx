import { ImageResponse } from "next/og";

export const alt =
  "3D Age Calculator — Exact calendar age in years, months, and days with an interactive 3D figure";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#0f1115",
          color: "#f3f4f6",
          padding: "64px 72px",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            fontSize: "24px",
            color: "#93c5fd",
          }}
        >
          Hardware &amp; Utility Lab
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              fontSize: "72px",
              fontWeight: 700,
              letterSpacing: "-0.03em",
              lineHeight: 1.08,
            }}
          >
            3D Age Calculator
          </div>
          <div
            style={{
              fontSize: "32px",
              color: "#9ca3af",
              maxWidth: "880px",
              lineHeight: 1.35,
            }}
          >
            Exact age in years, months, and days paired with an interactive 3D
            human model for your age group.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            gap: "24px",
            fontSize: "22px",
            color: "#d1d5db",
          }}
        >
          <span>7 Age Stages</span>
          <span style={{ color: "#4b5563" }}>·</span>
          <span>Orbit &amp; Zoom 3D</span>
          <span style={{ color: "#4b5563" }}>·</span>
          <span>100% Browser Private</span>
        </div>
      </div>
    ),
    {
      ...size,
    },
  );
}
