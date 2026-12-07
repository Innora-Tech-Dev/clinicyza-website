import { ROUTES } from "@/constants/constants";
import Button from "@/ui-components/buttons/Button";
import Icon from "@/ui-components/icons/Icon";
import styles from "./newsletter.module.css";

const COPY = {
  confirmed: { icon: "check", tone: "success", title: "You're subscribed", text: "Thanks for confirming. You'll get health tips from our doctors about once a month." },
  unsubscribed: { icon: "mail", tone: "neutral", title: "You've been unsubscribed", text: "You won't receive our newsletter any more. Account and appointment emails are not affected." },
  invalid: { icon: "alert", tone: "warning", title: "This link isn't valid", text: "It may have expired or already been used. You can sign up again from the footer of any page." },
};

export default function NewsletterStatusMain({ state }) {
  const c = COPY[state];
  return (
    <section className={`section ${styles.page}`}>
      <div className={`container ${styles.card}`}>
        <span className={`${styles.icon} ${styles[c.tone]}`}>
          <Icon name={c.icon} size={28} strokeWidth={2.2} />
        </span>
        <h1>{c.title}</h1>
        <p className="text-body-lg">{c.text}</p>
        <div className={styles.actions}>
          <Button href={ROUTES.blog}>Read the blog</Button>
          <Button variant="secondary" href={ROUTES.home}>
            Home
          </Button>
        </div>
      </div>
    </section>
  );
}
