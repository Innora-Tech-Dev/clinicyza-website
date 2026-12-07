import Image from "next/image";
import Link from "next/link";
import { ROUTES } from "@/constants/constants";
import StatusPill from "@/ui-components/badges/StatusPill";
import styles from "../blog.module.css";

export const formatDate = (d) => (d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Europe/Rome" }) : "");

/** Blog card; `featured` renders the large horizontal version. */
export default function PostCard({ post, featured = false }) {
  return (
    <article className={`${styles.card} ${featured ? styles.featured : ""}`}>
      <div className={styles.media}>
        {post.coverUrl ? (
          <Image src={post.coverUrl} alt={post.coverAlt} fill sizes={featured ? "(max-width: 992px) 100vw, 600px" : "(max-width: 768px) 100vw, 400px"} className={styles.img} priority={featured} />
        ) : (
          <span className={styles.placeholder} aria-hidden="true" />
        )}
      </div>
      <div className={styles.body}>
        <div className={styles.meta}>
          <StatusPill tone="lavender">{post.categoryLabel}</StatusPill>
          {featured && <StatusPill tone="navy">Featured</StatusPill>}
        </div>
        <h2 className={styles.cardTitle}>
          <Link href={ROUTES.post(post.slug)} className={styles.stretched}>
            {post.title}
          </Link>
        </h2>
        <p className={styles.excerpt}>{post.excerpt}</p>
        <p className={styles.byline}>
          {post.author?.name && <>{post.author.name} · </>}
          {formatDate(post.publishedAt)} · {post.readMinutes} min read
          {post.reviewer?.name && <span className={styles.reviewed}> · Reviewed by {post.reviewer.name}</span>}
        </p>
      </div>
    </article>
  );
}
