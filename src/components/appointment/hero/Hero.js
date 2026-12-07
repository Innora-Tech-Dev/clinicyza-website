import PageHero from "@/components/shared/page-hero/PageHero";
import { Accent } from "@/ui-components/typography/SectionHeading";

export default function Hero({ averageWaitMinutes }) {
  return (
    <PageHero
      current="Book consultation"
      eyebrow="Book consultation"
      title={
        <>
          See a doctor in <Accent>minutes</Accent>.
        </>
      }
      subtitle={`Choose what you need and when. Urgent appointments usually start within ${averageWaitMinutes} minutes to an hour.`}
    />
  );
}
