import Link from "next/link";
import { ROUTES } from "@/constants/constants";
import Button from "@/ui-components/buttons/Button";
import styles from "@/components/newsletter/newsletter.module.css";

export const metadata = { title: "Page not found", robots: { index: false } };

/** 404 inside the website layout (navbar, footer, emergency strip). */
export default function NotFound() {
  return (
    <section className={`section ${styles.page}`}>
      <div className={`container ${styles.card}`}>
        <p className="accent" style={{ fontSize: 72, lineHeight: 1 }}>
          404
        </p>
        <h1>We couldn&apos;t find that page</h1>
        <p className="text-body-lg">The link may be old or mistyped. Here are some places to start:</p>
        <div className={styles.actions}>
          <Button href={ROUTES.appointment} icon="arrow">
            Book consultation
          </Button>
          <Button variant="secondary" href={ROUTES.services}>
            Services & prices
          </Button>
        </div>
        <p className="text-body">
          Or visit our <Link href={ROUTES.faqs}>FAQs</Link>, <Link href={ROUTES.blog}>blog</Link> or <Link href={ROUTES.contact}>contact us</Link>.
        </p>
      </div>
    </section>
  );
}
