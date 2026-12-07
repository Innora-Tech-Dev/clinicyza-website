import { LEADERSHIP } from "@/data/about";
import Avatar from "@/ui-components/cards/Avatar";
import SectionHeading, { Accent } from "@/ui-components/typography/SectionHeading";
import styles from "./leadership.module.css";

/** Leadership team (spec M3 About). */
export default function Leadership() {
  return (
    <section className="section">
      <div className="container">
        <SectionHeading
          eyebrow="Leadership"
          title={
            <>
              Doctors and builders, <Accent>together</Accent>.
            </>
          }
        />
        <ul className={styles.grid}>
          {LEADERSHIP.map((p) => (
            <li key={p.name} className={styles.card}>
              <Avatar name={p.name} size="md" />
              <h3>{p.name}</h3>
              <p className={styles.role}>{p.role}</p>
              <p className="text-body">{p.bio}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
