import { ROUTES } from "@/constants/constants";
import Button from "@/ui-components/buttons/Button";
import DoctorCard from "@/ui-components/cards/DoctorCard";
import SectionHeading, { Accent } from "@/ui-components/typography/SectionHeading";
import styles from "./doctors.module.css";

/** Meet our doctors — verified doctors from the database (spec M3). Hidden when none are active yet. */
export default function Doctors({ doctors = [] }) {
  if (!doctors.length) return null;
  return (
    <section className="section">
      <div className="container">
        <SectionHeading
          eyebrow="Meet our doctors"
          title={
            <>
              Real doctors, <Accent>your</Accent> language.
            </>
          }
          subtitle="Every doctor's licence, ID and registration are verified before they see a patient."
        />
        <div className={styles.grid}>
          {doctors.slice(0, 4).map((d) => (
            <DoctorCard key={d.id} name={d.name} specialty={d.specialty} years={d.years} languages={d.languages} available={false} />
          ))}
        </div>
        <div className={styles.more}>
          <Button variant="secondary" href={ROUTES.doctorRegistration} icon="arrow">
            Are you a doctor? Join us
          </Button>
        </div>
      </div>
    </section>
  );
}
