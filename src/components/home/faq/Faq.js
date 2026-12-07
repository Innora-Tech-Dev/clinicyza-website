import Link from "next/link";
import { ROUTES } from "@/constants/constants";
import { FAQS, fillFaq } from "@/data/faqs";
import Accordion from "@/ui-components/feedback/Accordion";
import SectionHeading from "@/ui-components/typography/SectionHeading";
import styles from "./faq.module.css";

/** Home FAQ — the questions marked `home` in data/faqs.js. */
export default function Faq({ marketing, items }) {
  const list = (items ?? FAQS.filter((f) => f.home)).map((f) => ({ key: f.key, question: f.question, answer: fillFaq(f.answer, marketing) }));
  return (
    <section className="section">
      <div className={`container ${styles.grid}`}>
        <div>
          <SectionHeading eyebrow="FAQ" title="Questions, answered." subtitle="Can't find what you need? Our care team is here to help." />
          <Link href={ROUTES.faqs} className={styles.mail}>
            See all FAQs →
          </Link>
        </div>
        <Accordion items={list} />
      </div>
    </section>
  );
}
