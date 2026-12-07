import { notFound } from "next/navigation";
import Location from "@/pages-files/Location";
import { getLocation, getLocations } from "@/lib/content";

/** City landing pages: /online-doctor-<city>, managed in Admin › Website content › Locations. */
const PREFIX = "online-doctor-";

export async function generateStaticParams() {
  return (await getLocations()).map((l) => ({ location: l.slug }));
}

async function load(params) {
  const { location } = await params;
  if (!location.startsWith(PREFIX)) return null;
  return getLocation(location);
}

export async function generateMetadata({ params }) {
  const loc = await load(params);
  if (!loc) return {};
  return {
    title: loc.seo.metaTitle || `Online doctor in ${loc.city}`,
    description: loc.seo.metaDescription || loc.intro,
    alternates: { canonical: `/${loc.slug}` },
  };
}

export default async function LocationPage({ params }) {
  const loc = await load(params);
  if (!loc) notFound();
  return <Location location={loc} />;
}
