import "server-only";
import { env } from "@/config/env";
import { CONTACT, DEFAULT_MARKETING, EMERGENCY } from "@/constants/constants";

/**
 * Website content from clinicyza-server (server components only).
 * Every read is cached and refreshed at most every 60 s, and right away when admin publishes
 * (the API calls /api/revalidate with the tag). If the API is down, pages fall back to safe defaults
 * so the site — and `next build` — keep working.
 *
 * Tags: "site" (settings, ticker, banners) · "doctors" · "blog" · "blog:<slug>" · "legal" · "legal:<key>" · "locations" · "services" · "countries"
 */
const REVALIDATE_SECONDS = 60;

async function get(path, tags, fallback) {
  try {
    const res = await fetch(`${env.apiBaseUrl}${path}`, {
      next: { revalidate: REVALIDATE_SECONDS, tags },
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(8000),
    });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`API ${res.status}`);
    return (await res.json()).data;
  } catch (error) {
    if (process.env.NODE_ENV !== "production") console.warn(`[content] ${path} unavailable: ${error.message}`);
    return fallback;
  }
}

const FALLBACK_SITE = {
  settings: {
    general: {
      marketing: DEFAULT_MARKETING,
      contact: { supportEmail: CONTACT.supportEmail, phone: CONTACT.phone, whatsapp: CONTACT.whatsapp, address: CONTACT.address },
      emergencyLine: EMERGENCY.line,
      currency: "EUR",
      maintenanceMode: false,
    },
  },
  ticker: [],
  banners: [],
};

/** Settings + ticker + banner cards. Always returns an object. */
export async function getSite() {
  const data = await get("/public/site", ["site"], FALLBACK_SITE);
  const general = { ...FALLBACK_SITE.settings.general, ...data?.settings?.general };
  return {
    ticker: data?.ticker ?? [],
    banners: data?.banners ?? [],
    marketing: { ...DEFAULT_MARKETING, ...general.marketing },
    contact: { ...FALLBACK_SITE.settings.general.contact, ...general.contact },
    emergencyLine: general.emergencyLine,
    maintenanceMode: Boolean(general.maintenanceMode),
  };
}

export const getMarketing = async () => (await getSite()).marketing;

export const getDoctors = async () => (await get("/public/doctors", ["doctors"], { items: [] }))?.items ?? [];

export async function getBlogList({ category, search, page = 1 } = {}) {
  const qs = new URLSearchParams();
  if (category) qs.set("category", category);
  if (search) qs.set("search", search);
  if (page > 1) qs.set("page", String(page));
  return get(`/public/blog?${qs}`, ["blog"], { items: [], featured: null, page: 1, pages: 1, total: 0, categories: [] });
}

export const getPost = (slug) => get(`/public/blog/${encodeURIComponent(slug)}`, ["blog", `blog:${slug}`], null);

export const getLegal = async (key) => (await get(`/public/legal/${key}`, ["legal", `legal:${key}`], null))?.document ?? null;

export const getLocations = async () => (await get("/public/locations", ["locations"], { items: [] }))?.items ?? [];

export const getLocation = async (slug) => (await get(`/public/locations/${encodeURIComponent(slug)}`, ["locations"], null))?.location ?? null;

export const getSitemapData = () => get("/public/sitemap", ["blog", "locations", "services"], { posts: [], locations: [], services: [] });

/**
 * Services catalogue (admin › Catalogue › Services, M5). Only active services priced for an enabled
 * country are returned. `price` is the lowest price ("from €35"); `prices` lists every country.
 */
export const getServices = async () => (await get("/public/services", ["services"], { items: [] }))?.items ?? [];

export const getService = async (slug) => (await get(`/public/services/${encodeURIComponent(slug)}`, ["services"], null))?.service ?? null;

/** Countries patients can book from (code, name, timezone, emergency numbers). */
export const getCountries = async () => (await get("/public/countries", ["services", "countries"], { items: [] }))?.items ?? [];

/** "€35" */
export const money = (amount) => `€${Number(amount).toLocaleString("en-IE")}`;
