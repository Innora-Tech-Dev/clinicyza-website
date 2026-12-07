import { notFound } from "next/navigation";
import { getLegal } from "@/lib/content";
import { ROUTES } from "@/constants/constants";
import Breadcrumb from "@/ui-components/navigation/Breadcrumb";
import Icon from "@/ui-components/icons/Icon";
import styles from "./legal.module.css";

const fmt = (d) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Rome" });

/** Legal template (spec M3): the live version of a LegalDocument from Admin › Legal documents. */
export default async function LegalMain({ docKey }) {
  const doc = await getLegal(docKey);
  if (!doc) notFound();
  const toc = doc.toc?.filter((t) => t.level === 2) ?? [];

  return (
    <div className={`container ${styles.page}`}>
      <Breadcrumb items={[{ label: "Home", href: ROUTES.home }, { label: doc.title }]} />
      <header className={styles.header}>
        <h1>{doc.title}</h1>
        <p className={styles.meta}>
          Version {doc.version} · Effective {fmt(doc.effectiveAt)} · Last updated {fmt(doc.publishedAt)}
        </p>
      </header>
      {doc.updatedNotice && (
        <p className={styles.notice} role="note">
          <Icon name="info" size={18} />
          <span>
            <strong>We&apos;ve updated this document.</strong> {doc.updatedNotice}
          </span>
        </p>
      )}
      <div className={styles.layout}>
        {toc.length > 2 && (
          <nav className={styles.toc} aria-label="Sections">
            <ol>
              {toc.map((t) => (
                <li key={t.id}>
                  <a href={`#${t.id}`}>{t.text}</a>
                </li>
              ))}
            </ol>
          </nav>
        )}
        <div className="prose" dangerouslySetInnerHTML={{ __html: doc.content }} />
      </div>
    </div>
  );
}

/** Shared metadata for legal pages. */
export async function legalMetadata(docKey, path) {
  const doc = await getLegal(docKey);
  return {
    title: doc?.title ?? "Legal",
    description: doc ? `${doc.title} for Clinicyza, version ${doc.version}.` : undefined,
    alternates: { canonical: path },
  };
}
