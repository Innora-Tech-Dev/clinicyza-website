import { ROUTES } from "@/constants/constants";
import Button from "@/ui-components/buttons/Button";
import Eyebrow from "@/ui-components/badges/Eyebrow";
import TrustBadge from "@/ui-components/badges/TrustBadge";
import StatusPill from "@/ui-components/badges/StatusPill";
import Toast from "@/ui-components/feedback/Toast";
import Icon from "@/ui-components/icons/Icon";
import { Accent } from "@/ui-components/typography/SectionHeading";
import styles from "./hero.module.css";

/** Home hero (spec M3): headline, CTAs, doctor visual with floating cards. Figures from admin settings. */
export default function Hero({ marketing, doctor }) {
  return (
    <section className={styles.hero}>
      <div className={`container ${styles.grid}`}>
        <div className={styles.content}>
          <Eyebrow>Online doctors · Across Europe</Eyebrow>
          <h1>
            See a licensed doctor in <Accent>minutes</Accent>, not days.
          </h1>
          <p className="text-body-lg">
            Same-day video consultations with EU-licensed doctors, in your language. E-prescriptions go straight to your pharmacy; certificates arrive by email.
          </p>

          <div className={styles.actions}>
            <Button size="lg" href={ROUTES.appointment} icon="arrow">
              Book consultation
            </Button>
            <Button size="lg" variant="secondary" href={ROUTES.services}>
              Services & prices
            </Button>
          </div>

          <div className={styles.pills}>
            <StatusPill tone="success" dot>
              Doctors available today
            </StatusPill>
            <StatusPill tone="lavender">from €{marketing.consultationFrom}</StatusPill>
            <StatusPill tone="navy">~{marketing.averageWaitMinutes} min wait</StatusPill>
          </div>

          <div className={styles.trust}>
            <TrustBadge icon="shield">GDPR compliant</TrustBadge>
            <TrustBadge icon="lock">Encrypted video</TrustBadge>
          </div>
        </div>

        <div className={styles.visual} aria-hidden="true">
          <div className={styles.ring} />
          <div className={styles.doctorPhoto}>
            <span className={styles.doctorInitials}>{doctor.initials}</span>
            <div className={styles.doctorTag}>
              <strong>{doctor.name}</strong>
              <span>{doctor.specialty}</span>
            </div>
          </div>
          <div className={styles.floatTop}>
            <span className={styles.rating}>
              <Icon name="star" size={16} fill="currentColor" strokeWidth={0} /> {marketing.patientRating}
            </span>
            <span>patient rating</span>
          </div>
          <div className={styles.toast}>
            <Toast type="success" title="Prescription sent" description="Farmacia Centrale, Milan" />
          </div>
        </div>
      </div>
    </section>
  );
}
