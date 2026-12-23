import type { Metadata } from "next";
import { ServicesPage } from "@/components/service/ServicesPage";
import { PageSignals } from "@/components/site-header/PageSignals";

export const metadata: Metadata = {
  title: "Services",
  description: "Business Consultancy, Healthcare Management and General Trading by White Mark, Abu Dhabi.",
};

export default function Services() {
  return (
    <div>
      <ServicesPage />
      <PageSignals />
    </div>
  );
}
