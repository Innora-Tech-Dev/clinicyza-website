import { notFound } from "next/navigation";
import NewsletterStatus from "@/pages-files/NewsletterStatus";

const STATES = ["confirmed", "unsubscribed", "invalid"];

export const dynamicParams = false;
export const generateStaticParams = () => STATES.map((state) => ({ state }));
export const metadata = { title: "Newsletter", robots: { index: false } };

export default async function NewsletterStatusPage({ params }) {
  const { state } = await params;
  if (!STATES.includes(state)) notFound();
  return <NewsletterStatus state={state} />;
}
