import { SITE } from "@/constants/constants";
import { MISSION } from "@/data/about";
import CardMedia from "@/ui-components/cards/CardMedia";
import Stat from "@/ui-components/stats/Stat";
import SectionHeading, { Accent } from "@/ui-components/typography/SectionHeading";
import styles from "./mission.module.css";

/** Mission & vision, with live figures from admin settings. */
export default function Mission({ marketing }) {
  const stats = [
    { value: `${marketing.doctorsCount}+`, label: "EU-licensed doctors" },
    { value: String(marketing.patientRating), suffix: "/5", label: "patient rating" },
  ];
  return (
    <section className="section">
      <div className={`container ${styles.grid}`}>
        <div className={styles.media}>
          <CardMedia height={420} caption="Photo · doctor on a video call" />
        </div>
        <div className={styles.content}>
          <SectionHeading
            eyebrow="Our mission"
            title={
              <>
                Good care shouldn&apos;t <Accent>wait</Accent>.
              </>
            }
          />
          <p className="text-body-lg">
            <strong>Mission.</strong> {MISSION.mission}
          </p>
          <p className="text-body-lg">
            <strong>Vision.</strong> {MISSION.vision}
          </p>
          <p className="text-body">
            Falling ill abroad or simply not getting an appointment shouldn&apos;t mean days of worry. {SITE.name} gives you a licensed doctor on video
            in minutes, with prescriptions and certificates handled for you.
          </p>
          <div className={styles.stats}>
            {stats.map((stat) => (
              <Stat key={stat.label} {...stat} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
