import WebsiteLayout from "./(website)/layout";
import NotFound from "./(website)/not-found";

export { metadata } from "./(website)/not-found";

/** Unmatched URLs anywhere on the site get the website 404 with navbar and footer. */
export default function RootNotFound() {
  return (
    <WebsiteLayout>
      <NotFound />
    </WebsiteLayout>
  );
}
