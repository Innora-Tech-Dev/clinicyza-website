"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { forVisitor, visitorCountry } from "@/lib/client/visitor";
import styles from "./announcementBar.module.css";

const noop = () => () => {};

/**
 * Navy announcement bar with rotating ticker messages (spec M3, managed in Admin › Ticker & banners).
 * Messages scroll as a marquee; it pauses on hover and stops entirely for reduced motion.
 */
export default function AnnouncementBar({ messages = [] }) {
  const country = useSyncExternalStore(noop, visitorCountry, () => null);
  const items = messages.filter((m) => forVisitor(m, country));
  if (!items.length) return null;

  const row = (hidden) =>
    items.map((m) => (
      <li key={`${m.id}${hidden ? "-copy" : ""}`} className={styles.item} aria-hidden={hidden || undefined}>
        <span className={styles.spark} aria-hidden="true">✦</span>
        {m.href ? (
          <Link href={m.href} tabIndex={hidden ? -1 : undefined}>
            {m.text}
          </Link>
        ) : (
          m.text
        )}
      </li>
    ));

  return (
    <div className={styles.bar} role="region" aria-label="Announcements">
      <div className={styles.track} style={{ "--duration": `${Math.max(20, items.length * 8)}s` }}>
        <ul className={styles.list}>{row(false)}</ul>
        <ul className={styles.list}>{row(true)}</ul>
      </div>
    </div>
  );
}
