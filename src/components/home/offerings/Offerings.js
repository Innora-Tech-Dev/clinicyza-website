import { OFFERINGS } from "@/data/home";
import IconTile from "@/ui-components/icons/IconTile";
import SectionHeading, { Accent } from "@/ui-components/typography/SectionHeading";
import styles from "./offerings.module.css";

/** Core offerings bento (spec M3). */
export default function Offerings() {
  return (
    <section className="section">
      <div className="container">
        <SectionHeading
          eyebrow="What we offer"
          title={
            <>
              Everything your GP does, <Accent>online</Accent>.
            </>
          }
          subtitle="From a quick question to a prescription — handled by the same doctor, start to finish."
        />
        <div className={styles.bento}>
          {OFFERINGS.map((o) => (
            <article key={o.key} className={`${styles.tile} ${o.size === "lg" ? styles.large : ""}`}>
              <IconTile name={o.icon} size={o.size === "lg" ? "lg" : "md"} tone={o.size === "lg" ? "white" : "lavender"} />
              <h3>{o.title}</h3>
              <p>{o.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
