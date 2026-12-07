import Hero from "./hero/Hero";
import Benefits from "./benefits/Benefits";
import Onboarding from "./onboarding/Onboarding";
import RegistrationForm from "./registration-form/RegistrationForm";
import styles from "./doctorRegisteration.module.css";

/** Join as a doctor (spec M3): value props, onboarding timeline, application form. */
export default function DoctorRegisterationMain() {
  return (
    <>
      <Hero />
      <Onboarding />
      <section className="section">
        <div className={`container ${styles.grid}`}>
          <RegistrationForm />
          <Benefits />
        </div>
      </section>
    </>
  );
}
