import PharmacyPrescription from "@/pages-files/PharmacyPrescription";

export const dynamic = "force-dynamic";
export const metadata = { title: "E-prescription", robots: { index: false, follow: false }, referrer: "no-referrer" };

// /rx/{token} — secure link emailed to the pharmacy (expires after 30 days)
export default async function PharmacyPrescriptionPage({ params }) {
  const { token } = await params;
  return <PharmacyPrescription token={token} />;
}
