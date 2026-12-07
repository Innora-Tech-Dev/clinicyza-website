import RxMain from "@/components/rx/RxMain";
import { pharmacyPrescription } from "@/lib/publicDocs";

/** Pharmacy secure link view — rendered by app/(website)/rx/[token]/page.js */
export default async function PharmacyPrescription({ token }) {
  return <RxMain token={token} result={await pharmacyPrescription(token)} />;
}
