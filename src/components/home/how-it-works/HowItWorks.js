import { HOW_IT_WORKS } from "@/data/home";
import IconTile from "@/ui-components/icons/IconTile";
import SectionHeading, { Accent } from "@/ui-components/typography/SectionHeading";
import styles from "./howItWorks.module.css";

/** How it works — 4 steps, including messaging your doctor after the visit (spec M3). */
export default function HowItWorks() {
  return (
    <section className="section section-surface">
      <div className="container">
        <SectionHeading
          eyebrow="How it works"
          title={
            <>
              From symptom to treatment in <Accent>four</Accent> steps.
            </>
          }
          subtitle="No waiting rooms, no phone queues."
        />
        <ol className={styles.steps}>
          {HOW_IT_WORKS.map((step, index) => (
            <li key={step.title} className={styles.step}>
              <div className={styles.top}>
                <IconTile name={step.icon} size="lg" />
                <span className={styles.number}>0{index + 1}</span>
              </div>
              <h3>{step.title}</h3>
              <p className="text-body">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
