import Verify from "@/pages-files/Verify";

export const dynamic = "force-dynamic";
export const metadata = { title: "Verify a document", robots: { index: false, follow: false } };

// /verify/{code} — QR code on every signed Clinicyza document (validity only, no medical content)
export default async function VerifyPage({ params }) {
  const { code } = await params;
  return <Verify code={code} />;
}
