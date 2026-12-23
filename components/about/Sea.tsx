"use client";

import Image from "next/image";
import { useRef } from "react";
import { abuDhabiSea } from "@/components/home/photos";
import { gsap, MQ, useGSAP } from "@/lib/gsap";

const SIZES = "(min-width: 1024px) 100vw, 190vw";
/** Where the photograph's horizon lies: the clouds are cut there, so they can drift without a seam. */
const SKY = 634 / 1200;

/**
 * One photograph from the white of the page down to its teal: the sentence
 * stands in the sky, the rest of the mission lies in deep water. The clouds are
 * a second plane, cut on the horizon, and drift as the reader scrolls past.
 */
export function Sea() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(ref);
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const drift = () => (q(".wm-ab-sea__photo")[0] as HTMLElement).offsetWidth * 0.036;
        gsap.fromTo(
          q(".wm-ab-sea__clouds"),
          { x: drift },
          {
            x: () => -drift(),
            ease: "none",
            scrollTrigger: { trigger: q(".wm-ab-sea__sky"), start: "top bottom", end: "bottom top", scrub: true, invalidateOnRefresh: true },
          },
        );
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <section ref={ref} className="wm-ab-sea" aria-labelledby="wm-ab-sea-h">
      <div className="wm-ab-sea__body">
        <div className="wm-in wm-ab-sea__in">
          <div className="wm-ab-sea__photo" role="img" aria-label="A calm sea off Sir Bani Yas, Abu Dhabi, under a pale sky.">
            <div className="wm-ab-sea__water">
              <Image src={abuDhabiSea} alt="" fill quality={80} sizes={SIZES} className="object-cover" />
              <div className="wm-ab-sea__clouds" style={{ height: `${(SKY * 100).toFixed(3)}%` }}>
                <div className="absolute inset-x-0 top-0" style={{ height: `${(100 / SKY).toFixed(3)}%` }}>
                  <Image src={abuDhabiSea} alt="" fill quality={80} sizes={SIZES} className="object-cover" />
                </div>
              </div>
            </div>
            <div className="wm-ab-sea__depth" />
          </div>

          <div className="wm-ab-sea__sky">
            <h2 id="wm-ab-sea-h" className="wm-display wm-ab-sea__h">
              We are committed to empowering organizations to achieve their full potential.
            </h2>
          </div>

          <div className="wm-ab-sea__deep">
            <p className="wm-kicker">Our mission</p>
            <p className="wm-display wm-ab-sea__say">
              Our mission is to deliver <span className="wm-ab-nb">end-to-end</span> management across business consultancy, healthcare operations, and global
              trading, providing strategic guidance, operational oversight, and financial control.
            </p>
            <p className="wm-text">
              Through innovation, tailored strategies, and operational excellence, we act as the catalyst for transformative
              growth and <span className="wm-ab-nb">long-term</span> performance.
            </p>
          </div>
        </div>
      </div>
      {/* Where the deep water passes under the header. */}
      <i className="wm-ab-sea__tone" data-tone="teal" aria-hidden="true" />
    </section>
  );
}
