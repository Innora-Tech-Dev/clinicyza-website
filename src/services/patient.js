"use client";

/**
 * Patient calls from the booking flow (browser only). They go to /api/v1/* on the website's own domain,
 * which Next.js forwards to clinicyza-server (next.config.mjs), so the patient's httpOnly auth cookies
 * are first-party. An expired access token is refreshed once and the request retried.
 */
const BASE = "/api/v1";

export class BookingError extends Error {
  constructor({ status, code, message, details }) {
    super(message || "Something went wrong. Please try again.");
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

async function raw(path, { method = "GET", body, form } = {}) {
  let response;
  try {
    response = await fetch(`${BASE}${path}`, {
      method,
      credentials: "include",
      headers: { "X-Client": "web", ...(form ? {} : { "Content-Type": "application/json" }) },
      body: form ?? (body !== undefined ? JSON.stringify(body) : undefined),
      cache: "no-store",
    });
  } catch {
    throw new BookingError({ status: 0, code: "NETWORK", message: "We couldn't reach Clinicyza. Check your connection and try again." });
  }
  const json = await response.json().catch(() => null);
  if (!response.ok || !json?.success) {
    throw new BookingError({ status: response.status, code: json?.error?.code, message: json?.error?.message, details: json?.error?.details });
  }
  return json.data;
}

let refreshing = null;
async function call(path, options) {
  try {
    return await raw(path, options);
  } catch (error) {
    if (error.status === 401 && error.code === "TOKEN_EXPIRED") {
      refreshing ??= raw("/patient/refresh", { method: "POST" }).finally(() => (refreshing = null));
      await refreshing;
      return raw(path, options);
    }
    throw error;
  }
}

/** First message for a field from a 422, or the error message. */
export const fieldErrors = (error) => Object.fromEntries((Array.isArray(error?.details) ? error.details : []).map((d) => [d.field, d.message]));

// ---- Account ----
export const getMe = () => call("/patient/me").then((d) => d.user);
export const login = (email, password) => raw("/patient/login", { method: "POST", body: { email, password } });
export const logout = () => raw("/patient/logout", { method: "POST", body: {} }).catch(() => null);
export const signup = (input) => raw("/patient/signup", { method: "POST", body: input });
export const verifyEmail = (email, code) => raw("/patient/verify-email", { method: "POST", body: { email, code } });
export const resendCode = (email) => raw("/patient/resend-code", { method: "POST", body: { email } });

// ---- Booking (steps 2-5) ----
export function getSlots({ service, country, timezone, from, days = 7, doctor }) {
  const qs = new URLSearchParams({ service, country, timezone, days: String(days) });
  if (from) qs.set("from", from);
  if (doctor) qs.set("doctor", doctor);
  return raw(`/public/availability?${qs}`);
}
export const bookingProfile = (country) => call(`/patient/booking-profile?country=${encodeURIComponent(country)}`);
export const pharmacies = (country, search = "") => raw(`/public/pharmacies?country=${encodeURIComponent(country)}${search ? `&search=${encodeURIComponent(search)}` : ""}`);
export function uploadAttachment(file) {
  const form = new FormData();
  form.append("file", file);
  return call("/patient/bookings/uploads", { method: "POST", form });
}
export const holdSlot = (input) => call("/patient/bookings", { method: "POST", body: input });
export const getBooking = (id) => call(`/patient/bookings/${id}`);
export const releaseBooking = (id) => call(`/patient/bookings/${id}`, { method: "DELETE" }).catch(() => null);
export const applyCoupon = (id, code) => call(`/patient/bookings/${id}/coupon`, { method: "POST", body: { code } });
export const removeCoupon = (id) => call(`/patient/bookings/${id}/coupon`, { method: "DELETE" });
export const confirmBooking = (id) => call(`/patient/bookings/${id}/confirm`, { method: "POST" });
export const calendarUrl = (id) => `${BASE}/patient/appointments/${id}/calendar`;
