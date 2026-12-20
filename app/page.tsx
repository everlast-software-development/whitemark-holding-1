import { Hero } from "@/components/hero/Hero";
import { SiteHeader } from "@/components/site-header/SiteHeader";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <Hero />
        {/* Placeholder for the next section, so the pin and the CTA can be tested. */}
        <section id="services" aria-label="Services" className="wm-next" />
      </main>
    </>
  );
}
