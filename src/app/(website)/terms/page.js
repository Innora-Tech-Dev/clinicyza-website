import Legal from "@/pages-files/Legal";
import { legalMetadata } from "@/components/legal/LegalMain";

export const generateMetadata = () => legalMetadata("terms", "/terms");

export default function TermsPage() {
  return <Legal docKey="terms" />;
}
