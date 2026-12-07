import Legal from "@/pages-files/Legal";
import { legalMetadata } from "@/components/legal/LegalMain";

export const generateMetadata = () => legalMetadata("privacy", "/privacy");

export default function PrivacyPage() {
  return <Legal docKey="privacy" />;
}
