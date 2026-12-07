import { SITE, SOCIAL_LINKS } from "@/constants/constants";
import { getServices, getSite } from "@/lib/content";
import AnnouncementBar from "@/components/layout/announcement-bar/AnnouncementBar";
import Navbar from "@/components/layout/navbar/Navbar";
import EmergencyStrip from "@/components/layout/emergency-strip/EmergencyStrip";
import Footer from "@/components/layout/footer/Footer";
import FloatingActions from "@/components/layout/floating-actions/FloatingActions";
import JsonLd from "@/components/shared/json-ld/JsonLd";
import Maintenance from "@/components/shared/maintenance/Maintenance";
import CookieConsent from "@/ui-components/cookie-consent/CookieConsent";
import Analytics from "@/ui-components/cookie-consent/Analytics";

/**
 * Shared layout for every public website page (spec M3 "Global elements"):
 * ticker → sticky navbar → page → emergency strip → footer, plus cookie consent, WhatsApp and scroll-to-top.
 * Ticker messages, contact details and figures come from the admin (cached 60 s, instant on publish).
 */
export default async function WebsiteLayout({ children }) {
  const [site, services] = await Promise.all([getSite(), getServices()]);

  if (site.maintenanceMode) {
    return <Maintenance contact={site.contact} emergencyLine={site.emergencyLine} />;
  }

  const organization = {
    "@context": "https://schema.org",
    "@type": "MedicalOrganization",
    name: SITE.name,
    legalName: SITE.legalName,
    url: SITE.url,
    logo: `${SITE.url}/icon`,
    description: SITE.description,
    medicalSpecialty: ["PrimaryCare", "Dermatology", "Gynecologic", "Psychiatric"],
    email: site.contact.supportEmail,
    telephone: site.contact.phone,
    address: { "@type": "PostalAddress", streetAddress: site.contact.address },
    sameAs: SOCIAL_LINKS.map((s) => s.href),
  };

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <AnnouncementBar messages={site.ticker} />
      <Navbar consultationFrom={site.marketing.consultationFrom} services={services} />
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      <EmergencyStrip line={site.emergencyLine} />
      <Footer contact={site.contact} marketing={site.marketing} />
      <FloatingActions whatsapp={site.contact.whatsapp} />
      <CookieConsent />
      <Analytics />
      <JsonLd data={organization} />
    </>
  );
}
