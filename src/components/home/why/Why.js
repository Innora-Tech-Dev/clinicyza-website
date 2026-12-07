import { WHY } from "@/data/home";
import IconTile from "@/ui-components/icons/IconTile";
import SectionHeading, { Accent } from "@/ui-components/typography/SectionHeading";
import styles from "./why.module.css";

/** Why Clinicyza (spec M3). */
export default function Why({ marketing }) {
  return (
    <section className={`section ${styles.section}`}>
      <div className={`container ${styles.grid}`}>
        <div>
          <SectionHeading
            eyebrow="Why Clinicyza"
            title={
              <>
                Care you can <Accent>trust</Accent>.
              </>
            }
            subtitle={`${marketing.doctorsCount}+ verified doctors across ${marketing.countriesCount} countries, rated ${marketing.patientRating} by patients.`}
          />
        </div>
        <ul className={styles.list}>
          {WHY.map((w) => (
            <li key={w.title}>
              <IconTile name={w.icon} tone="white" />
              <div>
                <h3>{w.title}</h3>
                <p>{w.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
