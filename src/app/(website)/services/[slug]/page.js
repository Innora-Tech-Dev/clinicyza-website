import { notFound } from "next/navigation";
import ServiceDetail from "@/pages-files/ServiceDetail";
import { getService, getServices } from "@/lib/content";

// Services come from the admin catalogue: new ones render on first visit, hidden ones return 404.
export const dynamicParams = true;
export const generateStaticParams = async () => (await getServices()).map((s) => ({ slug: s.slug }));

export async function generateMetadata({ params }) {
  const service = await getService((await params).slug);
  if (!service) return {};
  return {
    title: service.seo?.metaTitle || `${service.title} online — from €${service.price}`,
    description: service.seo?.metaDescription || `${service.intro} Fixed price from €${service.price}, ${service.minutes} minutes, with an EU-licensed doctor.`,
    alternates: { canonical: `/services/${service.slug}` },
  };
}

export default async function ServiceDetailPage({ params }) {
  const service = await getService((await params).slug);
  if (!service) notFound();
  return <ServiceDetail service={service} />;
}
