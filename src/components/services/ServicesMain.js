import { Suspense } from "react";
import { getServices, getSite } from "@/lib/content";
import Hero from "./hero/Hero";
import ServicesList, { ServicesListWithQuery } from "./services-list/ServicesList";

/** Services page — listing with search, category chips and sort. */
export default async function ServicesMain() {
  const [{ marketing }, services] = await Promise.all([getSite(), getServices()]);
  return (
    <>
      <Hero consultationFrom={marketing.consultationFrom} />
      {/* Fallback = the full pre-rendered list, so there is no layout shift while ?q= is read */}
      <Suspense fallback={<ServicesList services={services} consultationFrom={marketing.consultationFrom} />}>
        <ServicesListWithQuery services={services} consultationFrom={marketing.consultationFrom} />
      </Suspense>
    </>
  );
}
