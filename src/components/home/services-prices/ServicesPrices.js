"use client";

import { useState } from "react";
import { ROUTES } from "@/constants/constants";
import { SERVICE_CATEGORIES } from "@/data/services";
import Button from "@/ui-components/buttons/Button";
import ServiceCard from "@/ui-components/cards/ServiceCard";
import FilterTabs from "@/ui-components/navigation/FilterTabs";
import SectionHeading, { Accent } from "@/ui-components/typography/SectionHeading";
import styles from "../services/services.module.css";

/** Services & prices with category tabs (spec M3). */
export default function ServicesPrices({ services = [] }) {
  const [category, setCategory] = useState("all");
  const tabs = SERVICE_CATEGORIES.filter((c) => c.value === "all" || services.some((s) => s.category === c.value));
  const list = services.filter((s) => category === "all" || s.category === category).slice(0, 6);

  if (!services.length) return null;
  return (
    <section className="section section-surface">
      <div className="container">
        <div className={styles.head}>
          <SectionHeading
            eyebrow="Services & prices"
            title={
              <>
                One <Accent>fixed</Accent> price. No surprises.
              </>
            }
            subtitle="The price you see is the price you pay. If our doctor can't help online, you're refunded."
          />
          <Button variant="secondary" href={ROUTES.services} icon="arrow">
            All services
          </Button>
        </div>
        <FilterTabs options={tabs} value={category} onChange={setCategory} aria-label="Service categories" className={styles.tabs} />
        <div className={styles.grid}>
          {list.map((s) => (
            <ServiceCard
              key={s.id}
              category={s.categoryLabel}
              duration={`${s.minutes} min`}
              title={s.title}
              description={s.description}
              price={s.price}
              detailsHref={ROUTES.service(s.id)}
              bookHref={`${ROUTES.appointment}?service=${s.id}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
