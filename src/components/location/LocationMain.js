import { ROUTES, SITE } from "@/constants/constants";
import { getServices, getSite } from "@/lib/content";
import JsonLd from "@/components/shared/json-ld/JsonLd";
import PageHero from "@/components/shared/page-hero/PageHero";
import HowItWorks from "@/components/home/how-it-works/HowItWorks";
import Stats from "@/components/home/stats/Stats";
import Button from "@/ui-components/buttons/Button";
import ServiceCard from "@/ui-components/cards/ServiceCard";
import Icon from "@/ui-components/icons/Icon";
import styles from "./location.module.css";

/** Location landing template (spec M3), e.g. /online-doctor-milan. */
export default async function LocationMain({ location }) {
  const [{ marketing }, services] = await Promise.all([getSite(), getServices()]);
  const popular = services.filter((s) => s.popular).slice(0, 3);
  return (
    <>
      <PageHero current={`Online doctor in ${location.city}`} eyebrow={`${location.city}${location.region ? ` · ${location.region}` : ""}`} title={location.headline || `See a doctor online in ${location.city}`} subtitle={location.intro}>
        <Button href={ROUTES.appointment} icon="arrow">
          Book consultation
        </Button>
        <Button variant="secondary" href={ROUTES.services}>
          Services & prices
        </Button>
      </PageHero>

      {(location.highlights.length > 0 || location.languages.length > 0) && (
        <section className={styles.highlights}>
          <div className="container">
            <ul>
              {location.highlights.map((h) => (
                <li key={h}>
                  <Icon name="check" size={18} strokeWidth={2.4} /> {h}
                </li>
              ))}
              {location.languages.length > 0 && (
                <li>
                  <Icon name="globe" size={18} /> Doctors speaking {location.languages.join(", ")}
                </li>
              )}
            </ul>
          </div>
        </section>
      )}

      <Stats marketing={marketing} />

      <section className="section">
        <div className="container">
          <h2 className={styles.h2}>Popular in {location.city}</h2>
          <div className={styles.grid}>
            {popular.map((s) => (
              <ServiceCard key={s.id} category={s.categoryLabel} duration={`${s.minutes} min`} title={s.title} description={s.description} price={s.price} detailsHref={ROUTES.service(s.id)} bookHref={`${ROUTES.appointment}?service=${s.id}`} />
            ))}
          </div>
        </div>
      </section>

      <HowItWorks />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "MedicalWebPage",
          name: `Online doctor in ${location.city}`,
          url: `${SITE.url}/${location.slug}`,
          description: location.intro,
          about: { "@type": "MedicalBusiness", name: SITE.name, areaServed: { "@type": "City", name: location.city } },
        }}
      />
    </>
  );
}
