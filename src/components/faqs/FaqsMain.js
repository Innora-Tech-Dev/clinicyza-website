import Link from "next/link";
import { ROUTES } from "@/constants/constants";
import { FAQ_CATEGORIES, FAQS, fillFaq } from "@/data/faqs";
import { getSite } from "@/lib/content";
import PageHero from "@/components/shared/page-hero/PageHero";
import JsonLd from "@/components/shared/json-ld/JsonLd";
import { Accent } from "@/ui-components/typography/SectionHeading";
import FaqBrowser from "./FaqBrowser";
import styles from "./faqs.module.css";

/** FAQs (spec M3): categories + search, FAQPage structured data. */
export default async function FaqsMain() {
  const { marketing, contact } = await getSite();
  const items = FAQS.map((f) => ({ ...f, answer: fillFaq(f.answer, marketing) }));
  return (
    <>
      <PageHero
        current="FAQs"
        eyebrow="Help centre"
        title={
          <>
            Questions, <Accent>answered</Accent>.
          </>
        }
        subtitle="Everything you need to know about seeing a doctor online with Clinicyza."
      />
      <section className="section">
        <div className="container">
          <FaqBrowser items={items} categories={FAQ_CATEGORIES} />
          <div className={styles.help}>
            <p>
              Still have a question? <Link href={ROUTES.contact}>Contact us</Link> or email <a href={`mailto:${contact.supportEmail}`}>{contact.supportEmail}</a>.
            </p>
          </div>
        </div>
      </section>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: items.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
        }}
      />
    </>
  );
}
