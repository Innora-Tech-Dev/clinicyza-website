"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { forVisitor, visitorCountry } from "@/lib/client/visitor";
import Icon from "@/ui-components/icons/Icon";
import styles from "./bannerCards.module.css";

const noop = () => () => {};

/** Headline with the accent word in violet italic. */
function Headline({ text, accent }) {
  const i = accent ? text.indexOf(accent) : -1;
  if (i < 0) return text;
  return (
    <>
      {text.slice(0, i)}
      <span className="accent">{accent}</span>
      {text.slice(i + accent.length)}
    </>
  );
}

/** Promotional banner cards (Admin p.40), filtered by the visitor's country in the browser. */
export default function BannerCards({ banners = [] }) {
  const country = useSyncExternalStore(noop, visitorCountry, () => null);
  const list = banners.filter((b) => forVisitor(b, country)).slice(0, 2);
  if (!list.length) return null;

  return (
    <section className={styles.section} aria-label="Announcements">
      <div className={`container ${styles.grid} ${list.length === 1 ? styles.single : ""}`}>
        {list.map((b) => (
          <article key={b.id} className={`${styles.card} ${styles[b.background] ?? ""}`}>
            {b.eyebrow && <p className={styles.eyebrow}>{b.eyebrow}</p>}
            <h2 className={styles.headline}>
              <Headline text={b.headline} accent={b.accentWord} />
            </h2>
            {b.body && <p className={styles.body}>{b.body}</p>}
            {b.buttonLabel && b.href && (
              <Link href={b.href} className={styles.button}>
                {b.buttonLabel} <Icon name="arrow" size={18} strokeWidth={2} />
              </Link>
            )}
            <span className={styles.ring} aria-hidden="true" />
          </article>
        ))}
      </div>
    </section>
  );
}
