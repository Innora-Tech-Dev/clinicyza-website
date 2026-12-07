import Link from "next/link";
import { MEDICAL_DISCLAIMER, ROUTES, SITE } from "@/constants/constants";
import { getCountries, getDoctors, getServices, getSite } from "@/lib/content";
import JsonLd from "@/components/shared/json-ld/JsonLd";
import Button from "@/ui-components/buttons/Button";
import Eyebrow from "@/ui-components/badges/Eyebrow";
import TrustBadge from "@/ui-components/badges/TrustBadge";
import DoctorCard from "@/ui-components/cards/DoctorCard";
import ServiceCard from "@/ui-components/cards/ServiceCard";
import Accordion from "@/ui-components/feedback/Accordion";
import Icon from "@/ui-components/icons/Icon";
import Breadcrumb from "@/ui-components/navigation/Breadcrumb";
import styles from "./serviceDetail.module.css";

/**
 * Service detail template (spec M3): what we treat, what we can't treat online, doctors offering it,
 * price card, FAQs and a sticky Book card.
 */
export default async function ServiceDetailMain({ service }) {
  const [doctors, site, services, countries] = await Promise.all([getDoctors(), getSite(), getServices(), getCountries()]);
  const countryName = (code) => countries.find((c) => c.code === code)?.name ?? code;
  const samePrice = service.prices.every((p) => p.amount === service.price);
  const offering = doctors.filter((d) => service.doctors?.includes(d.id));
  const related = services.filter((s) => s.id !== service.id && s.category === service.category).concat(services.filter((s) => s.category !== service.category && s.popular)).slice(0, 3);
  const bookHref = `${ROUTES.appointment}?service=${service.id}`;
  const faqs = [
    ...service.faqs,
    { question: "How much does it cost?", answer: `${service.prices.length > 1 && !service.prices.every((p) => p.amount === service.price) ? `From €${service.price} (${service.prices.map((p) => `€${p.amount} in ${p.country}`).join(", ")})` : `€${service.price}`} for a ${service.minutes}-minute video consultation. The price you see is the price you pay.` },
    { question: "What if the doctor can't help online?", answer: "They'll explain where to go next. If your concern can't be treated online, you're refunded in full." },
  ].map((f, i) => ({ key: String(i), ...f }));

  return (
    <>
      <section className={styles.hero}>
        <div className="container">
          <Breadcrumb items={[{ label: "Home", href: ROUTES.home }, { label: "Services", href: ROUTES.services }, { label: service.title }]} />
          <div className={styles.heroGrid}>
            <div className={styles.heroText}>
              <Eyebrow>{service.categoryLabel}</Eyebrow>
              <h1>{service.title}</h1>
              <p className="text-body-lg">{service.intro}</p>
              <div className={styles.badges}>
                <TrustBadge icon="clock">{service.minutes} min video</TrustBadge>
                <TrustBadge icon="award">EU-licensed doctors</TrustBadge>
                <TrustBadge icon="globe">5 languages</TrustBadge>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className={`container ${styles.layout}`}>
        <div className={styles.main}>
          <section aria-labelledby="treat">
            <h2 id="treat" className={styles.h2}>What we treat</h2>
            <ul className={styles.checks}>
              {service.treats.map((t) => (
                <li key={t}>
                  <Icon name="check" size={18} strokeWidth={2.4} /> {t}
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="cant" className={styles.cant}>
            <h2 id="cant" className={styles.h2}>What we can&apos;t treat online</h2>
            <ul className={styles.crosses}>
              {service.cantTreat.map((t) => (
                <li key={t}>
                  <Icon name="x" size={18} strokeWidth={2.4} /> {t}
                </li>
              ))}
            </ul>
            <p className={styles.emergency}>
              <Icon name="alert" size={18} /> {site.emergencyLine}
            </p>
          </section>

          {offering.length > 0 && (
            <section aria-labelledby="doctors">
              <h2 id="doctors" className={styles.h2}>Doctors offering this service</h2>
              <div className={styles.doctors}>
                {offering.slice(0, 3).map((d) => (
                  <DoctorCard key={d.id} name={d.name} specialty={d.specialty} years={d.years} languages={d.languages} available={false} />
                ))}
              </div>
            </section>
          )}

          <section aria-labelledby="faqs">
            <h2 id="faqs" className={styles.h2}>Frequently asked questions</h2>
            <Accordion items={faqs} />
          </section>

          <p className={styles.disclaimer}>{MEDICAL_DISCLAIMER}</p>
        </div>

        <aside className={styles.aside} aria-label="Book this service">
          <div className={styles.bookCard}>
            <p className={styles.bookLabel}>Fixed price{samePrice ? "" : " · from"}</p>
            <p className={`${styles.price} tabular`}>€{service.price}</p>
            <p className={styles.bookMeta}>{service.minutes}-minute video consultation · same day</p>
            {!samePrice && (
              <dl className={styles.countryPrices} aria-label="Price by country">
                {service.prices.map((p) => (
                  <div key={p.country}>
                    <dt>{countryName(p.country)}</dt>
                    <dd className="tabular">€{p.amount}</dd>
                  </div>
                ))}
              </dl>
            )}
            <ul className={styles.bookList}>
              <li><Icon name="check" size={16} strokeWidth={2.4} /> E-prescription if suitable</li>
              <li><Icon name="check" size={16} strokeWidth={2.4} /> Notes and documents in your portal</li>
              <li><Icon name="check" size={16} strokeWidth={2.4} /> Message your doctor afterwards</li>
            </ul>
            <Button block size="lg" href={bookHref} icon="arrow">
              Book now
            </Button>
            <p className={styles.bookNote}>Refunded if we can&apos;t help online.</p>
          </div>
        </aside>
      </div>

      <section className="section section-surface">
        <div className="container">
          <h2 className={styles.relatedTitle}>Related services</h2>
          <div className={styles.related}>
            {related.map((s) => (
              <ServiceCard key={s.id} category={s.categoryLabel} duration={`${s.minutes} min`} title={s.title} description={s.description} price={s.price} detailsHref={ROUTES.service(s.id)} bookHref={`${ROUTES.appointment}?service=${s.id}`} />
            ))}
          </div>
          <p className={styles.all}>
            <Link href={ROUTES.services}>See all services →</Link>
          </p>
        </div>
      </section>

      <div className={styles.mobileBar}>
        <span className="tabular">
          <strong>€{service.price}</strong> · {service.minutes} min
        </span>
        <Button href={bookHref} icon="arrow">
          Book now
        </Button>
      </div>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "MedicalWebPage",
          name: service.title,
          description: service.intro,
          url: `${SITE.url}${ROUTES.service(service.id)}`,
          about: { "@type": "MedicalTherapy", name: service.title },
          offers: { "@type": "Offer", price: service.price, priceCurrency: "EUR" },
          publisher: { "@type": "MedicalOrganization", name: SITE.name, url: SITE.url },
        }}
      />
    </>
  );
}
