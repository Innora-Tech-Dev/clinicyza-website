import ServiceDetailMain from "@/components/service-detail/ServiceDetailMain";

/** Service detail view — rendered by app/(website)/services/[slug]/page.js */
export default function ServiceDetail({ service }) {
  return <ServiceDetailMain service={service} />;
}
