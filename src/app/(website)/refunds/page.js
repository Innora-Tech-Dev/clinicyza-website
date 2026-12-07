import Legal from "@/pages-files/Legal";
import { legalMetadata } from "@/components/legal/LegalMain";

export const generateMetadata = () => legalMetadata("refunds", "/refunds");

export default function RefundsPage() {
  return <Legal docKey="refunds" />;
}
