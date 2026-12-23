import { News } from "@/components/home/News";
import { Values } from "@/components/home/Values";
import { Vision } from "@/components/home/Vision";
import { Why } from "@/components/home/Why";
import { Hero } from "@/components/hero/Hero";
import { Services } from "@/components/services/Services";
import { PageSignals } from "@/components/site-header/PageSignals";

export default function Home() {
  return (
    // One element of its own: the hero's pin moves the hero into a spacer, and React
    // could no longer find it as the neighbour of the next page.
    <div>
      {/* In page order: ScrollTrigger has to measure the hero's pin before anything below it. */}
      <Hero />
      <Services />
      <Vision />
      <Why />
      <Values />
      <News />
      <PageSignals />
    </div>
  );
}
