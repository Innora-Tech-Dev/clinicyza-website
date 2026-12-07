import Icon from "@/ui-components/icons/Icon";
import styles from "./emergencyStrip.module.css";

/** Red emergency strip above the footer (spec §1, M3). Text comes from admin settings. */
export default function EmergencyStrip({ line }) {
  return (
    <div className={styles.strip} role="note">
      <div className={`container ${styles.inner}`}>
        <Icon name="alert" size={18} strokeWidth={2} />
        <p>
          {line} <a href="tel:112">Call 112</a>
        </p>
      </div>
    </div>
  );
}
