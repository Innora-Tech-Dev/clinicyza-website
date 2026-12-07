import { TRUST_ITEMS } from "@/data/home";
import Icon from "@/ui-components/icons/Icon";
import styles from "./trustMarquee.module.css";

/** Slow scrolling trust row under the hero (spec M3 "trust marquee"). */
export default function TrustMarquee() {
  const row = (hidden) => (
    <ul className={styles.list} aria-hidden={hidden || undefined}>
      {TRUST_ITEMS.map((t) => (
        <li key={t}>
          <Icon name="check" size={16} strokeWidth={2.4} />
          {t}
        </li>
      ))}
    </ul>
  );
  return (
    <section className={styles.marquee} aria-label="Why patients trust us">
      <div className={styles.track}>
        {row(false)}
        {row(true)}
      </div>
    </section>
  );
}
