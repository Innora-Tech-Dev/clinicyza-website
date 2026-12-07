import { SITE } from "@/constants/constants";
import { OG_SIZE, ogCard } from "@/lib/og/ogCard";

export const alt = `${SITE.name} — ${SITE.tagline}`;
export const size = OG_SIZE;
export const contentType = "image/png";

export default function OpengraphImage() {
  return ogCard({ eyebrow: "Online doctors across Europe", title: "See a licensed doctor in minutes, not days." });
}
