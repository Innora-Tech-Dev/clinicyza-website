import Stat from "@/ui-components/stats/Stat";
import styles from "./stats.module.css";

const compact = (n) => (n >= 1000 ? `${Math.round(n / 1000).toLocaleString("en-IE")}k+` : `${n}+`);

/** Stats band — every figure comes from admin System settings (spec §1: never hard-coded). */
export default function Stats({ marketing, overlap = false }) {
  const stats = [
    { value: compact(marketing.consultationsCount), label: "consultations" },
    { value: String(marketing.patientRating), suffix: "/5", label: "patient rating" },
    { value: `${marketing.doctorsCount}+`, label: "EU-licensed doctors" },
    { value: `<${marketing.averageWaitMinutes}`, suffix: "min", label: "average wait" },
  ];
  return (
    <section className={`${styles.section} ${overlap ? styles.overlap : ""}`} aria-label="Key figures">
      <div className="container">
        <div className={styles.band}>
          {stats.map((stat) => (
            <Stat key={stat.label} {...stat} />
          ))}
        </div>
      </div>
    </section>
  );
}
