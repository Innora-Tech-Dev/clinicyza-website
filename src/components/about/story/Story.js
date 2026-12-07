import { TIMELINE } from "@/data/about";
import SectionHeading, { Accent } from "@/ui-components/typography/SectionHeading";
import styles from "./story.module.css";

/** Story timeline (spec M3 About). */
export default function Story() {
  return (
    <section className="section section-surface">
      <div className="container">
        <SectionHeading
          eyebrow="Our story"
          title={
            <>
              From one idea to <Accent>Europe</Accent>.
            </>
          }
        />
        <ol className={styles.timeline}>
          {TIMELINE.map((t) => (
            <li key={t.year}>
              <span className={styles.year}>{t.year}</span>
              <h3>{t.title}</h3>
              <p className="text-body">{t.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
