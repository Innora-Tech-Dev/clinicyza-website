"use client";

import { STORAGE_KEYS } from "@/constants/constants";

/**
 * Best guess at the visitor's country for ticker / banner targeting, without any tracking:
 * the region in the browser language (it-IT → IT). Pages are cached for everyone, so
 * targeting happens in the browser.
 */
export function visitorCountry() {
  if (typeof window === "undefined") return null;
  const saved = window.localStorage.getItem(STORAGE_KEYS.country);
  if (saved) return saved;
  for (const lang of navigator.languages ?? [navigator.language]) {
    const region = lang?.split("-")[1];
    if (region?.length === 2) return region.toUpperCase();
  }
  return null;
}

/** Item is shown when it targets everyone, or the visitor's country. Unknown country → only "everyone" items. */
export const forVisitor = (item, country) => !item.countries?.length || (country && item.countries.includes(country));
