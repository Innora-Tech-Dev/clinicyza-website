import Legal from "@/pages-files/Legal";
import { legalMetadata } from "@/components/legal/LegalMain";

export const generateMetadata = () => legalMetadata("cookies", "/cookies");

export default function CookiesPage() {
  return <Legal docKey="cookies" />;
}
