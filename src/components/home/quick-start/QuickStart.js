import Link from "next/link";
import { ROUTES } from "@/constants/constants";
import Icon from "@/ui-components/icons/Icon";
import IconTile from "@/ui-components/icons/IconTile";
import styles from "./quickStart.module.css";

/** Quick-start booking teaser (spec M3): jump straight into step 1 with a service picked. */
export default function QuickStart({ marketing, services = [] }) {
  const popular = services.filter((s) => s.popular).slice(0, 4);
  return (
    <section className={styles.section} aria-labelledby="quick-start-title">
      <div className={`container ${styles.card}`}>
        <div className={styles.text}>
          <h2 id="quick-start-title">What do you need help with?</h2>
          <p>Pick a service to start booking. You&apos;ll see the price and the next available times.</p>
        </div>
        <ul className={styles.options}>
          {popular.map((s) => (
            <li key={s.id}>
              <Link href={`${ROUTES.appointment}?service=${s.id}`} className={styles.option}>
                <IconTile name={s.icon} size="sm" />
                <span className={styles.label}>
                  {s.title}
                  <small className="tabular">
                    from €{s.price} · {s.minutes} min
                  </small>
                </span>
                <Icon name="arrow" size={18} />
              </Link>
            </li>
          ))}
          <li>
            <Link href={`${ROUTES.appointment}?service=gp-video`} className={`${styles.option} ${styles.notSure}`}>
              <IconTile name="stetho" size="sm" tone="white" />
              <span className={styles.label}>
                Not sure? Start a GP consultation
                <small>from €{marketing.consultationFrom}</small>
              </span>
              <Icon name="arrow" size={18} />
            </Link>
          </li>
        </ul>
      </div>
    </section>
  );
}
