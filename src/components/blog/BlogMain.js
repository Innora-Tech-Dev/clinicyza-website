import Link from "next/link";
import { ROUTES } from "@/constants/constants";
import { getBlogList } from "@/lib/content";
import PageHero from "@/components/shared/page-hero/PageHero";
import NewsletterForm from "@/components/layout/footer/newsletter/NewsletterForm";
import EmptyState from "@/ui-components/feedback/EmptyState";
import { Accent } from "@/ui-components/typography/SectionHeading";
import PostCard from "./blog-list/PostCard";
import BlogSearch from "./blog-list/BlogSearch";
import styles from "./blog.module.css";

const href = ({ category, q, page }) => {
  const qs = new URLSearchParams();
  if (category) qs.set("category", category);
  if (q) qs.set("q", q);
  if (page > 1) qs.set("page", String(page));
  const s = qs.toString();
  return s ? `${ROUTES.blog}?${s}` : ROUTES.blog;
};

/** Blog listing (spec M3): featured post, categories, search, pagination. Content from Admin › Blogs. */
export default async function BlogMain({ category, search, page = 1 }) {
  const data = await getBlogList({ category, search, page });
  const categories = data.categories ?? [];
  const items = data.items.filter((p) => p.id !== data.featured?.id);

  return (
    <>
      <PageHero
        current="Blog"
        eyebrow="Clinicyza health blog"
        title={
          <>
            Health advice, <Accent>reviewed</Accent> by doctors.
          </>
        }
        subtitle="Practical, evidence-based articles from our medical team."
      />

      <section className="section">
        <div className="container">
          <div className={styles.toolbar}>
            <nav aria-label="Blog categories">
              <ul className={styles.chips}>
                <li>
                  <Link href={href({ q: search })} aria-current={!category ? "page" : undefined} className={!category ? styles.chipOn : ""}>
                    All
                  </Link>
                </li>
                {categories.map((c) => (
                  <li key={c.key}>
                    <Link href={href({ category: c.key, q: search })} aria-current={category === c.key ? "page" : undefined} className={category === c.key ? styles.chipOn : ""}>
                      {c.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <BlogSearch defaultValue={search ?? ""} category={category} />
          </div>

          {data.featured && <PostCard post={data.featured} featured />}

          {items.length > 0 ? (
            <div className={styles.grid}>
              {items.map((p) => (
                <PostCard key={p.id} post={p} />
              ))}
            </div>
          ) : (
            !data.featured && (
              <EmptyState
                title={search ? `No articles match “${search}”` : "No articles here yet"}
                description="Try another search or category."
                action={<Link href={ROUTES.blog}>See all articles</Link>}
              />
            )
          )}

          {data.pages > 1 && (
            <nav className={styles.pagination} aria-label="Pages">
              {page > 1 && <Link href={href({ category, q: search, page: page - 1 })}>← Newer</Link>}
              <span>
                Page {page} of {data.pages}
              </span>
              {page < data.pages && <Link href={href({ category, q: search, page: page + 1 })}>Older →</Link>}
            </nav>
          )}

          <div className={styles.newsletter}>
            <div>
              <h2>Get health tips in your inbox</h2>
              <p>One email a month. No spam, unsubscribe any time.</p>
            </div>
            <NewsletterForm source="Blog" tone="light" />
          </div>
        </div>
      </section>
    </>
  );
}
