"use client";

import { useMemo, useState } from "react";
import EmptyState from "@/ui-components/feedback/EmptyState";
import Accordion from "@/ui-components/feedback/Accordion";
import SearchField from "@/ui-components/inputs/SearchField";
import FilterTabs from "@/ui-components/navigation/FilterTabs";
import styles from "./faqs.module.css";

/** Category tabs + search over the FAQ list. */
export default function FaqBrowser({ items, categories }) {
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");
  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((f) => (category === "all" || f.category === category) && (!q || `${f.question} ${f.answer}`.toLowerCase().includes(q)));
  }, [items, category, query]);

  return (
    <div className={styles.browser}>
      <div className={styles.toolbar}>
        <FilterTabs options={categories} value={category} onChange={setCategory} aria-label="FAQ categories" className={styles.tabs} />
        <SearchField id="faq-search" placeholder="Search questions" aria-label="Search questions" value={query} onChange={(e) => setQuery(e.target.value)} fieldClassName={styles.search} />
      </div>
      <p className={styles.count} aria-live="polite">
        {list.length} question{list.length === 1 ? "" : "s"}
      </p>
      {list.length ? (
        <Accordion key={`${category}-${query}`} items={list} defaultActiveKey={query ? list[0]?.key : undefined} />
      ) : (
        <EmptyState title={`No questions match “${query}”`} description="Try other words, or contact our care team." />
      )}
    </div>
  );
}
