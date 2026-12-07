import Faqs from "@/pages-files/Faqs";

export const metadata = {
  title: "FAQs",
  description: "Answers about booking, prices, video consultations, prescriptions, privacy and your Clinicyza account.",
  alternates: { canonical: "/faqs" },
};

export default function FaqsPage() {
  return <Faqs />;
}
