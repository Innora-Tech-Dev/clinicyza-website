import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };

/** Branded 1200×630 social card (navy, lavender accent). Uses the built-in font to stay fast. */
export function ogCard({ eyebrow, title, footer = "clinicyza.com" }) {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "linear-gradient(135deg, #0F1E4A 0%, #1B2C66 100%)", color: "#fff" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div style={{ width: 56, height: 56, borderRadius: 16, background: "#F3E8FF", color: "#0F1E4A", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32, fontWeight: 700 }}>C</div>
          <div style={{ fontSize: 34, fontWeight: 700 }}>Clinicyza</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {eyebrow && <div style={{ fontSize: 26, letterSpacing: 4, textTransform: "uppercase", color: "#D4B8FC" }}>{eyebrow}</div>}
          <div style={{ fontSize: title.length > 60 ? 56 : 68, fontWeight: 700, lineHeight: 1.1, maxWidth: 1000 }}>{title}</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26, color: "#E6D4FE" }}>
          <span>{footer}</span>
          <span>EU-licensed doctors · Video consultations</span>
        </div>
      </div>
    ),
    OG_SIZE,
  );
}
