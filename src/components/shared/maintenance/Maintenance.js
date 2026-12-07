import Logo from "@/ui-components/logo/Logo";
import Icon from "@/ui-components/icons/Icon";
import styles from "./maintenance.module.css";

/** Shown on every website page while "Maintenance mode" is on in admin System settings. */
export default function Maintenance({ contact, emergencyLine }) {
  return (
    <main id="main" className={styles.page}>
      <Logo />
      <div className={styles.card}>
        <span className={styles.icon}>
          <Icon name="refresh" size={28} />
        </span>
        <h1>
          We&apos;ll be back <span className="accent">shortly</span>
        </h1>
        <p className="text-body-lg">
          Clinicyza is being updated. Booked appointments go ahead as planned — your doctor will join on time.
        </p>
        <p className="text-body">
          Questions? Email <a href={`mailto:${contact.supportEmail}`}>{contact.supportEmail}</a>
        </p>
      </div>
      <p className={styles.emergency}>{emergencyLine}</p>
    </main>
  );
}
