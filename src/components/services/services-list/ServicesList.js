"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Select } from "antd";
import { ROUTES } from "@/constants/constants";
import { SERVICE_CATEGORIES } from "@/data/services";
import Button from "@/ui-components/buttons/Button";
import ServiceCard from "@/ui-components/cards/ServiceCard";
import EmptyState from "@/ui-components/feedback/EmptyState";
import SearchField from "@/ui-components/inputs/SearchField";
import FilterTabs from "@/ui-components/navigation/FilterTabs";
import styles from "./servicesList.module.css";

const SORTS = [
  { value: "popular", label: "Most popular" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "name", label: "Name A–Z" },
];

const SORTERS = {
  popular: (a, b) => Number(Boolean(b.popular)) - Number(Boolean(a.popular)),
  "price-asc": (a, b) => a.price - b.price,
  "price-desc": (a, b) => b.price - a.price,
  name: (a, b) => a.title.localeCompare(b.title),
};

/** Reads ?q= (e.g. from "Conditions we treat" links). Wrapped in Suspense by ServicesMain. */
export function ServicesListWithQuery(props) {
  const q = useSearchParams().get("q") ?? "";
  return <ServicesList key={q} initialQuery={q} {...props} />;
}

/** Services listing (spec M3): search, category chips, sort and empty state. Pre-rendered with no query. */
export default function ServicesList({ services = [], consultationFrom, initialQuery = "" }) {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("popular");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return services.filter(
      (s) => (category === "all" || s.category === category) && (!q || [s.title, s.description, s.categoryLabel, ...s.treats].join(" ").toLowerCase().includes(q)),
    ).sort(SORTERS[sort]);
  }, [services, query, category, sort]);

  return (
    <section className="section">
      <div className="container">
        <div className={styles.toolbar}>
          <FilterTabs options={SERVICE_CATEGORIES} value={category} onChange={setCategory} aria-label="Service categories" className={styles.tabs} />
          <div className={styles.controls}>
            <SearchField id="service-search" fieldClassName={styles.search} aria-label="Search services and conditions" placeholder="Search e.g. acne, UTI" value={query} onChange={(e) => setQuery(e.target.value)} />
            <Select aria-label="Sort services" value={sort} onChange={setSort} options={SORTS} className={styles.sort} />
          </div>
        </div>

        <h2 className="sr-only">All services</h2>
        <p className={styles.count} aria-live="polite">
          {filtered.length} service{filtered.length === 1 ? "" : "s"}
        </p>

        {filtered.length > 0 ? (
          <div className={styles.grid}>
            {filtered.map((service) => (
              <ServiceCard
                key={service.id}
                category={service.categoryLabel}
                duration={`${service.minutes} min`}
                title={service.title}
                description={service.description}
                price={service.price}
                detailsHref={ROUTES.service(service.id)}
                bookHref={`${ROUTES.appointment}?service=${service.id}`}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            title={query ? `No services match “${query}”` : "No services in this category yet"}
            description={`Try a broader term, or talk to a GP from €${consultationFrom} — they'll guide you.`}
            action={
              <Button size="sm" href={`${ROUTES.appointment}?service=gp-video`} icon="arrow">
                Talk to a GP
              </Button>
            }
          />
        )}
      </div>
    </section>
  );
}
