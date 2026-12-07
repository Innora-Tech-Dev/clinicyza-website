import SectionHeading, { Accent } from "@/ui-components/typography/SectionHeading";
import styles from "./onboarding.module.css";

const STEPS = [
  { title: "Apply", text: "Tell us about your licence and experience, and upload your documents. About 10 minutes." },
  { title: "Verification", text: "Our clinical governance team checks your licence, ID and registration — usually 2–3 working days." },
  { title: "Welcome call", text: "A short video call about how Clinicyza works, prescribing rules and quality standards." },
  { title: "Set up your account", text: "Set your password, two-step verification, availability and the services you offer." },
  { title: "See patients", text: "Start consulting by video on your own schedule." },
];

/** Onboarding timeline (spec M3 "Join as a doctor"). */
export default function Onboarding() {
  return (
    <section className="section section-surface">
      <div className="container">
        <SectionHeading
          eyebrow="How joining works"
          title={
            <>
              From application to first patient in about a <Accent>week</Accent>.
            </>
          }
        />
        <ol className={styles.steps}>
          {STEPS.map((s, i) => (
            <li key={s.title}>
              <span className={styles.num}>{i + 1}</span>
              <h3>{s.title}</h3>
              <p className="text-body">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
