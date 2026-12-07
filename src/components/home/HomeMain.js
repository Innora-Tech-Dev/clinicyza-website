import { getDoctors, getServices, getSite } from "@/lib/content";
import { FAQS, fillFaq } from "@/data/faqs";
import JsonLd from "@/components/shared/json-ld/JsonLd";
import Hero from "./hero/Hero";
import TrustMarquee from "./trust-marquee/TrustMarquee";
import Offerings from "./offerings/Offerings";
import QuickStart from "./quick-start/QuickStart";
import ServicesPrices from "./services-prices/ServicesPrices";
import Conditions from "./conditions/Conditions";
import HowItWorks from "./how-it-works/HowItWorks";
import Why from "./why/Why";
import BannerCards from "./banner-cards/BannerCards";
import Doctors from "./doctors/Doctors";
import Testimonials from "./testimonials/Testimonials";
import Stats from "./stats/Stats";
import Faq from "./faq/Faq";

const initials = (name = "") => name.replace(/^Dr\.?\s*/, "").split(/\s+/).map((p) => p[0]).slice(0, 2).join("");

/** Home page (spec M3) — sections in the order the spec lists them. */
export default async function HomeMain() {
  const [site, doctors, services] = await Promise.all([getSite(), getDoctors(), getServices()]);
  const { marketing } = site;
  const lead = doctors[0] ?? { name: "Dr. Giulia Romano", specialty: "General practitioner" };
  const homeFaqs = FAQS.filter((f) => f.home);

  return (
    <>
      <Hero marketing={marketing} doctor={{ ...lead, initials: initials(lead.name) }} />
      <TrustMarquee />
      <Offerings />
      <QuickStart marketing={marketing} services={services} />
      <ServicesPrices services={services} />
      <BannerCards banners={site.banners} />
      <Conditions />
      <HowItWorks />
      <Why marketing={marketing} />
      <Doctors doctors={doctors} />
      <Testimonials />
      <Stats marketing={marketing} />
      <Faq marketing={marketing} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: homeFaqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: fillFaq(f.answer, marketing) } })),
        }}
      />
    </>
  );
}
