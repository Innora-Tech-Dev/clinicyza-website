import { ImageResponse } from "next/og";

export const size = { width: 512, height: 512 };
export const contentType = "image/png";

/** App icon (also used as the logo in structured data). */
export default function Icon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#0F1E4A", borderRadius: 112, color: "#F3E8FF", fontSize: 320, fontWeight: 700 }}>C</div>
    ),
    size,
  );
}
