import { getCountries, getServices, getSite } from "@/lib/content";
import Hero from "./hero/Hero";
import BookingFlow from "./booking-form/BookingFlow";

/** Book appointment (guest flow) — steps 1–2 with live prices and times (M5); payment arrives in M6. */
export default async function AppointmentMain({ initialService }) {
  const [site, services, countries] = await Promise.all([getSite(), getServices(), getCountries()]);
  return (
    <>
      <Hero averageWaitMinutes={site.marketing.averageWaitMinutes} />
      <section className="section">
        <div className="container">
          <BookingFlow initialService={initialService} services={services} countries={countries} />
        </div>
      </section>
    </>
  );
}
