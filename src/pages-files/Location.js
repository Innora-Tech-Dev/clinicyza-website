import LocationMain from "@/components/location/LocationMain";

/** City landing view — rendered by app/(website)/[location]/page.js */
export default function Location({ location }) {
  return <LocationMain location={location} />;
}
