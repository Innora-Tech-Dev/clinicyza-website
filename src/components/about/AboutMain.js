import { getSite } from "@/lib/content";
import Hero from "./hero/Hero";
import Story from "./story/Story";
import Mission from "./mission/Mission";
import Values from "./values/Values";
import Leadership from "./leadership/Leadership";
import Compliance from "./compliance/Compliance";

/** About page (spec M3): story timeline, mission/vision, values, leadership, compliance. */
export default async function AboutMain() {
  const { marketing } = await getSite();
  return (
    <>
      <Hero />
      <Mission marketing={marketing} />
      <Story />
      <Values />
      <Leadership />
      <Compliance />
    </>
  );
}
