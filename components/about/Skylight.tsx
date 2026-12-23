"use client";

import Image from "next/image";
import { useRef } from "react";
import { skylight } from "@/components/home/photos";
import { gsap, MQ, useGSAP } from "@/lib/gsap";

/**
 * The photograph's dark plaster and the bronze of the page are one colour, so
 * the skylight is cut into the page itself. The lines beside it begin where its
 * rim ends (shape-outside), and the glass takes light as the reader comes near.
 */
export function Skylight() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(ref);
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.fromTo(
          q(".wm-ab-lux__dusk"),
          { opacity: 0.82 },
          { opacity: 0, ease: "none", scrollTrigger: { trigger: ref.current, start: "top 85%", end: "top 5%", scrub: true } },
        );
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <section ref={ref} className="wm-sec wm-ab-lux" aria-labelledby="wm-ab-lux-h" data-tone="bronze">
      <div className="wm-in wm-ab-lux__in">
        <div className="wm-ab-lux__photo">
          <Image
            src={skylight}
            alt="Daylight and a pale lattice tower seen through a curved skylight in dark plaster, Abu Dhabi."
            fill
            quality={80}
            sizes="(min-width: 1024px) 74vw, 150vw"
            className="object-cover"
          />
          <div className="wm-ab-lux__dusk" />
        </div>
        <div className="wm-ab-lux__text">
          <i className="wm-ab-lux__rim" aria-hidden="true" />
          <p className="wm-kicker wm-ab-lux__k">Our vision</p>
          <h2 id="wm-ab-lux-h" className="wm-display wm-ab-lux__h">
            “Embrace the future” is more than a slogan;
          </h2>
          <p className="wm-ab-lux__on">
            it reflects our commitment to pioneering excellence, shaping industries, and leaving a lasting legacy of
            operational and strategic&nbsp;mastery.
          </p>
        </div>
        <div className="wm-ab-lux__foot">
          <p className="wm-display wm-ab-lux__say">
            We aim to create a future where organizations don’t just adapt, they drive change, innovate, and excel.
          </p>
          <p className="wm-text">
            Our vision is to lead industries by setting new benchmarks in business, healthcare, and trade management.
          </p>
        </div>
      </div>
    </section>
  );
}
