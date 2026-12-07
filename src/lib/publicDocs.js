import { env } from "@/config/env";

/** Public document endpoints (M8): verification and the pharmacy's secure link. Never cached. */
async function get(path) {
  try {
    const res = await fetch(`${env.apiBaseUrl}${path}`, { cache: "no-store" });
    const json = await res.json().catch(() => null);
    return { status: res.status, data: json?.data ?? null, error: json?.error?.message ?? null };
  } catch {
    return { status: 0, data: null, error: "We couldn't reach Clinicyza. Please try again in a moment." };
  }
}

export const verifyDocument = (code) => get(`/public/verify/${encodeURIComponent(code)}`);
export const pharmacyPrescription = (token) => get(`/public/rx/${encodeURIComponent(token)}`);
