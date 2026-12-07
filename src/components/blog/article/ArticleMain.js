import Image from "next/image";
import Link from "next/link";
import { MEDICAL_DISCLAIMER, ROUTES, SITE } from "@/constants/constants";
import JsonLd from "@/components/shared/json-ld/JsonLd";
import Button from "@/ui-components/buttons/Button";
import StatusPill from "@/ui-components/badges/StatusPill";
import Avatar from "@/ui-components/cards/Avatar";
import Icon from "@/ui-components/icons/Icon";
import Breadcrumb from "@/ui-components/navigation/Breadcrumb";
import PostCard, { formatDate } from "../blog-list/PostCard";
import styles from "./article.module.css";

/**
 * Blog article (spec M3): author and medical reviewer, table of contents, related posts, disclaimer.
 * The HTML was sanitised by clinicyza-server when the post was saved.
 */
export default function ArticleMain({ post, related = [] }) {
  const url = `${SITE.url}${ROUTES.post(post.slug)}`;
  const toc = post.toc?.filter((t) => t.level === 2) ?? [];

  return (
    <>
      <article>
        <header className={styles.header}>
          <div className={`container ${styles.narrow}`}>
            <Breadcrumb items={[{ label: "Home", href: ROUTES.home }, { label: "Blog", href: ROUTES.blog }, { label: post.categoryLabel, href: `${ROUTES.blog}?category=${post.category}` }]} />
            <StatusPill tone="lavender">{post.categoryLabel}</StatusPill>
            <h1 className={styles.title}>{post.title}</h1>
            {post.excerpt && <p className="text-body-lg">{post.excerpt}</p>}
            <div className={styles.people}>
              {post.author?.name && (
                <div className={styles.person}>
                  <Avatar name={post.author.name} size="sm" />
                  <span>
                    <strong>{post.author.name}</strong>
                    {post.author.title && <small>{post.author.title}</small>}
                  </span>
                </div>
              )}
              {post.reviewer?.name && (
                <div className={styles.person}>
                  <span className={styles.reviewIcon}>
                    <Icon name="check" size={16} strokeWidth={2.6} />
                  </span>
                  <span>
                    <strong>Medically reviewed by {post.reviewer.name}</strong>
                    <small>
                      {post.reviewer.title}
                      {post.reviewedAt ? ` · ${formatDate(post.reviewedAt)}` : ""}
                    </small>
                  </span>
                </div>
              )}
            </div>
            <p className={styles.meta}>
              Published {formatDate(post.publishedAt)} · {post.readMinutes} min read
            </p>
          </div>
        </header>

        {post.coverUrl && (
          <div className={`container ${styles.cover}`}>
            <Image src={post.coverUrl} alt={post.coverAlt} fill priority sizes="(max-width: 1248px) 100vw, 1200px" className={styles.coverImg} />
          </div>
        )}

        <div className={`container ${styles.layout}`}>
          {toc.length > 1 && (
            <nav className={styles.toc} aria-labelledby="toc-title">
              <p id="toc-title" className={styles.tocTitle}>
                On this page
              </p>
              <ol>
                {toc.map((t) => (
                  <li key={t.id}>
                    <a href={`#${t.id}`}>{t.text}</a>
                  </li>
                ))}
              </ol>
            </nav>
          )}
          <div className={styles.content}>
            <div className="prose" dangerouslySetInnerHTML={{ __html: post.content }} />
            <aside className={styles.disclaimer}>
              <Icon name="info" size={18} />
              <p>{MEDICAL_DISCLAIMER}</p>
            </aside>
            <div className={styles.cta}>
              <div>
                <p className={styles.ctaTitle}>Want to talk to a doctor about this?</p>
                <p>Same-day video consultations with EU-licensed doctors.</p>
              </div>
              <Button href={ROUTES.appointment} icon="arrow">
                Book consultation
              </Button>
            </div>
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section className="section section-surface" aria-labelledby="related-title">
          <div className="container">
            <h2 id="related-title" className={styles.relatedTitle}>
              Related articles
            </h2>
            <div className={styles.related}>
              {related.map((p) => (
                <PostCard key={p.id} post={p} />
              ))}
            </div>
            <p className={styles.all}>
              <Link href={ROUTES.blog}>All articles →</Link>
            </p>
          </div>
        </section>
      )}

      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "Article",
            headline: post.title,
            description: post.seo?.metaDescription,
            datePublished: post.publishedAt,
            dateModified: post.updatedAt,
            mainEntityOfPage: url,
            ...(post.coverUrl && { image: [post.coverUrl] }),
            author: post.author?.name ? { "@type": "Person", name: post.author.name } : { "@type": "Organization", name: SITE.name },
            publisher: { "@type": "MedicalOrganization", name: SITE.name, url: SITE.url },
          },
          {
            "@context": "https://schema.org",
            "@type": "MedicalWebPage",
            url,
            name: post.title,
            ...(post.reviewer?.name && { reviewedBy: { "@type": "Person", name: post.reviewer.name, jobTitle: post.reviewer.title } }),
            ...(post.reviewedAt && { lastReviewed: post.reviewedAt.slice(0, 10) }),
          },
        ]}
      />
    </>
  );
}
