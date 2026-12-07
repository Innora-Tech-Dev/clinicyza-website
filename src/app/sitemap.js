import { SITE } from "@/constants/constants";
import { getSitemapData } from "@/lib/content";

/** /sitemap.xml — static pages, services, published blog posts and city pages. Refreshed with the content cache. */
export default async function sitemap() {
  const base = SITE.url;
  const now = new Date();
  const statics = ["", "/about", "/services", "/blog", "/faqs", "/contact", "/appointment", "/doctor-registeration", "/privacy", "/terms", "/cookies", "/refunds", "/telemedicine-consent"];
  const data = await getSitemapData();
  return [
    ...statics.map((path) => ({ url: `${base}${path}`, lastModified: now, changeFrequency: path === "" || path === "/blog" ? "daily" : "monthly", priority: path === "" ? 1 : 0.7 })),
    ...(data?.services ?? []).map((s) => ({ url: `${base}/services/${s.slug}`, lastModified: new Date(s.updatedAt), changeFrequency: "monthly", priority: 0.8 })),
    ...(data?.posts ?? []).map((p) => ({ url: `${base}/blog/${p.slug}`, lastModified: new Date(p.updatedAt), changeFrequency: "weekly", priority: 0.6 })),
    ...(data?.locations ?? []).map((l) => ({ url: `${base}/${l.slug}`, lastModified: new Date(l.updatedAt), changeFrequency: "monthly", priority: 0.6 })),
  ];
}
