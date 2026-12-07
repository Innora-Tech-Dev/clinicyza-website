import Legal from "@/pages-files/Legal";
import { legalMetadata } from "@/components/legal/LegalMain";

export const generateMetadata = () => legalMetadata("telemedicine-consent", "/telemedicine-consent");

export default function TelemedicineConsentPage() {
  return <Legal docKey="telemedicine-consent" />;
}
