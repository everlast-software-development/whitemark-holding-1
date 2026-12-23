import Image from "next/image";
import { abuDhabiNight } from "@/components/home/photos";
import { PreloadPhoto } from "@/components/preload-photo";
import { ContactForm } from "./ContactForm";
import { MAIL } from "./deliver";

/** A phone shows a third of it; asking for its full width would only cost time. */
const SIZES = "(min-width: 1024px) 118vw, 170vw";

/** Abu Dhabi at night, and in front of it the form: the closed W, built of three fields and a button. */
export function ContactPage() {
  return (
    <section className="wm-sec wm-ct" aria-labelledby="wm-ct-h" data-tone="night">
      <PreloadPhoto src={abuDhabiNight} sizes={SIZES} />
      <div className="wm-in wm-ct__in">
        <div className="wm-ct-view">
          <Image
            src={abuDhabiNight}
            alt="The lit towers of Abu Dhabi at night, seen across the water."
            fill
            placeholder="blur"
            fetchPriority="high"
            sizes={SIZES}
            className="object-cover"
          />
        </div>
        <header className="wm-ct-head">
          <h1 id="wm-ct-h" className="wm-display wm-ct-h">
            <span>
              <span>Get in</span>
            </span>{" "}
            <span>
              <span>Touch</span>
            </span>
          </h1>
          <p className="wm-text">
            We are here to answer any question you may have. Feel free to reach via contact form.
          </p>
        </header>
        <ContactForm />
        <p className="wm-ct-where">
          <a href={`mailto:${MAIL}`} className="wm-uline">
            {MAIL}
          </a>
          <span>Abu Dhabi – UAE</span>
        </p>
      </div>
    </section>
  );
}
