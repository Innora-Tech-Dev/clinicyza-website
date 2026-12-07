import Link from "next/link";
import { ROUTES } from "@/constants/constants";
import { CONDITIONS } from "@/data/services";
import SectionHeading, { Accent } from "@/ui-components/typography/SectionHeading";
import styles from "./conditions.module.css";

/** Conditions treated (spec M3). */
export default function Conditions() {
  return (
    <section className="section">
      <div className={`container ${styles.grid}`}>
        <SectionHeading
          eyebrow="Conditions we treat"
          title={
            <>
              Common problems, <Accent>sorted</Accent>.
            </>
          }
          subtitle="Our doctors treat hundreds of everyday conditions. If something needs an in-person visit, they'll tell you where to go."
        />
        <ul className={styles.chips}>
          {CONDITIONS.map((c) => (
            <li key={c}>
              <Link href={`${ROUTES.services}?q=${encodeURIComponent(c)}`}>{c}</Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
