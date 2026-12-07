"use client";

import { COOKIE_POLICY_VERSION, STORAGE_KEYS } from "@/constants/constants";

/**
 * Cookie choice kept in localStorage (and recorded server-side as a CookieConsent row).
 * Tiny external store so components re-render on change without effects.
 */
export const CHANGE_EVENT = "cookie-consent-change";
export const OPEN_EVENT = "cookie-settings-open";

export const subscribe = (callback) => {
  window.addEventListener("storage", callback);
  window.addEventListener(CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CHANGE_EVENT, callback);
  };
};

export const getRaw = () => window.localStorage.getItem(STORAGE_KEYS.cookieConsent);

export function parseConsent(raw) {
  try {
    const value = JSON.parse(raw);
    return value?.version === COOKIE_POLICY_VERSION ? value : null; // policy changed → ask again
  } catch {
    return null;
  }
}

/** Read the saved consent anywhere: getCookieConsent()?.analytics */
export const getCookieConsent = () => (typeof window === "undefined" ? null : parseConsent(getRaw()));

export function writeConsent(choice) {
  const value = { essential: true, care: Boolean(choice.care), analytics: Boolean(choice.analytics), version: COOKIE_POLICY_VERSION, savedAt: new Date().toISOString() };
  window.localStorage.setItem(STORAGE_KEYS.cookieConsent, JSON.stringify(value));
  window.dispatchEvent(new Event(CHANGE_EVENT));
  return value;
}

export const openCookieSettings = () => window.dispatchEvent(new Event(OPEN_EVENT));
