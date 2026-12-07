import { SITE } from "@/constants/constants";
import { calendarUrl } from "@/services/patient";
import Button from "@/ui-components/buttons/Button";
import Icon from "@/ui-components/icons/Icon";
import IconTile from "@/ui-components/icons/IconTile";
import { euro } from "./ReviewStep";
import styles from "../bookingFlow.module.css";

/** Step 5 · Confirmation (spec §3.1, Patient p.11): appointment card, add to calendar, what happens next. */
export default function DoneStep({ booking, firstName, whenLabel }) {
  return (
    <section className={styles.done} aria-labelledby="done-title">
      <IconTile name="calcheck" size="lg" />
      <h2 id="done-title" className={styles.h2}>
        You&apos;re booked{firstName ? `, ${firstName}` : ""}
      </h2>
      <p className={styles.note}>Reference {booking.number}. We&apos;ve emailed you the details and a calendar file.</p>

      <div className={styles.doneCard}>
        <p className={styles.doneDoctor}>
          <strong>{booking.doctor.name}</strong>
          <small>
            {booking.service.name} · {booking.service.minutes} min video
          </small>
        </p>
        <p className={styles.doneWhen}>
          <strong>{whenLabel}</strong>
          <small>{booking.price.total ? `${euro(booking.price.total)} · not charged` : "No charge"}</small>
        </p>
        <div className={styles.calendarRow} aria-label="Add to calendar">
          <Button size="sm" variant="secondary" iconLeft="calendar" href={booking.calendar?.google} target="_blank" rel="noreferrer">
            Google
          </Button>
          <Button size="sm" variant="secondary" iconLeft="calendar" href={calendarUrl(booking.id)}>
            Apple / ICS
          </Button>
          <Button size="sm" variant="secondary" iconLeft="calendar" href={booking.calendar?.outlook} target="_blank" rel="noreferrer">
            Outlook
          </Button>
        </div>
      </div>

      <h3 className={styles.h3}>What happens next</h3>
      <ol className={styles.nextList}>
        <li>We&apos;ll remind you 24 h and 15 min before.</li>
        <li>Join from your patient portal 10 minutes before your time.</li>
        <li>Prescriptions and notes appear in My documents.</li>
      </ol>
      <p className={`${styles.note} ${styles.inlineIcon}`}>
        <Icon name="message" size={16} /> You can now message {booking.doctor.name} from your patient portal.
      </p>
      <div className={styles.actionsRow}>
        <Button href={`${SITE.portalUrl}/patient/appointments`} icon="arrow">
          Go to my appointments
        </Button>
        <Button variant="ghost" href="/">
          Back to home
        </Button>
      </div>
    </section>
  );
}
