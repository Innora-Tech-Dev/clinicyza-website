import PageHero from "@/components/shared/page-hero/PageHero";
import { Accent } from "@/ui-components/typography/SectionHeading";

export default function Hero({ consultationFrom }) {
  return (
    <PageHero
      current="Services"
      eyebrow="Services & pricing"
      title={
        <>
          Care for <Accent>everyday</Accent> health.
        </>
      }
      subtitle={`Clear, fixed prices from €${consultationFrom}. If our doctor can't help online, you're refunded.`}
    />
  );
}
