import Link from "next/link";
import { ROUTES } from "@/constants/constants";
import { COMPLIANCE } from "@/data/about";
import IconTile from "@/ui-components/icons/IconTile";
import SectionHeading, { Accent } from "@/ui-components/typography/SectionHeading";
import styles from "../leadership/leadership.module.css";

/** Compliance (spec M3 About). */
export default function Compliance() {
  return (
    <section className="section section-surface">
      <div className="container">
        <SectionHeading
          eyebrow="Compliance"
          title={
            <>
              Safety and privacy, <Accent>built in</Accent>.
            </>
          }
          subtitle="How we protect patients and their data."
        />
        <ul className={styles.grid}>
          {COMPLIANCE.map((c) => (
            <li key={c.title} className={styles.card}>
              <IconTile name={c.icon} />
              <h3>{c.title}</h3>
              <p className="text-body">{c.text}</p>
            </li>
          ))}
        </ul>
        <p className="text-body" style={{ marginTop: "var(--space-8)" }}>
          Read our <Link href={ROUTES.privacy}>privacy policy</Link> and <Link href={ROUTES.terms}>terms of service</Link>.
        </p>
      </div>
    </section>
  );
}
