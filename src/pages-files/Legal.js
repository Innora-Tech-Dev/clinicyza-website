import LegalMain from "@/components/legal/LegalMain";

/** Legal document view — used by /privacy, /terms, /cookies, /refunds, /telemedicine-consent */
export default function Legal({ docKey }) {
  return <LegalMain docKey={docKey} />;
}
