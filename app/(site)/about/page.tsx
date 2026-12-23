import type { Metadata } from "next";
import { Arrival } from "@/components/about/Arrival";
import { Sea } from "@/components/about/Sea";
import { Skylight } from "@/components/about/Skylight";
import { Wall } from "@/components/about/Wall";
import { PageSignals } from "@/components/site-header/PageSignals";

export const metadata: Metadata = {
  title: { absolute: "About White Mark" },
  description:
    "As a UAE-based parent company, we don’t just provide services, we manage, operate, and scale organizations with precision.",
};

export default function About() {
  return (
    <div>
      <Arrival />
      <Wall />
      <Sea />
      <Skylight />
      <PageSignals />
    </div>
  );
}
