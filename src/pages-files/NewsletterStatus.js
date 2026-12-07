import NewsletterStatusMain from "@/components/newsletter/NewsletterStatusMain";

/** Landing page for the confirm / unsubscribe links in newsletter emails. */
export default function NewsletterStatus({ state }) {
  return <NewsletterStatusMain state={state} />;
}
