import type { Metadata } from "next";
import { ContactPage } from "@/components/contact/ContactPage";
import { PageSignals } from "@/components/site-header/PageSignals";

export const metadata: Metadata = {
  title: "Contact",
  description: "We are here to answer any question you may have. White Mark, Abu Dhabi – UAE.",
};

export default function Contact() {
  return (
    <div>
      <ContactPage />
      <PageSignals />
    </div>
  );
}
