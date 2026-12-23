"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, MQ, useGSAP } from "@/lib/gsap";
import { louvrePool } from "./photos";

const REASONS = [
  {
    title: "Global Reach & Local Expertise",
    text: "Headquartered in Abu Dhabi with networks spanning international markets.",
  },
  {
    title: "Tailored Strategies",
    text: "Flexible, adaptable, and highly scalable project planning for both established corporations and ambitious startups.",
  },
  {
    title: "Uncompromising Integrity",
    text: "A steadfast commitment to transparency, regulatory compliance, and ethical operations.",
  },
];

/** One tall photograph with a slanted cut; the three reasons are floors that start on that cut. */
export function Why() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(ref);
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const pic = q(".wm-why__photo")[0];
        // The cut slides out of the screen's edge, parallel to itself.
        gsap.fromTo(
          pic,
          { "--cut": 0 },
          { "--cut": 1, ease: "power2.out", scrollTrigger: { trigger: pic, start: "top 82%", end: "top 25%", scrub: true } },
        );
        // The photograph is 112% tall and drifts by the 12% it has to spare.
        gsap.fromTo(
          q(".wm-why__drift"),
          { yPercent: 0 },
          { yPercent: -10.7, ease: "none", scrollTrigger: { trigger: pic, start: "top bottom", end: "bottom top", scrub: true } },
        );

        q(".wm-why__row").forEach((row) => {
          const s = gsap.utils.selector(row);
          const title = s(".wm-h3")[0] as HTMLElement;
          gsap.set(title, { clipPath: "inset(-12% -5% -22% -5%)" });
          gsap
            .timeline({
              scrollTrigger: { trigger: row, start: "top 84%", once: true },
              onComplete: () => gsap.set([title, title.firstElementChild], { clearProps: "clipPath,transform" }),
            })
            .fromTo(row, { "--rule": 0 }, { "--rule": 1, duration: 1.1, ease: "wm.inOut" }, 0)
            .fromTo(title.firstElementChild, { yPercent: -135 }, { yPercent: 0, duration: 1, ease: "wm.out" }, 0.2)
            .fromTo(s(".wm-text"), { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: 0.8, ease: "power3.out" }, 0.4);
        });
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <section ref={ref} id="why" className="wm-sec wm-why" aria-labelledby="wm-why-h" data-nav="/about">
      <div className="wm-in wm-why__in">
        <div className="wm-why__stage">
          <h2 id="wm-why-h" className="wm-display wm-why__h">
            Why Choose Us?
          </h2>
          <div className="wm-why__photo">
            <div className="wm-why__drift">
              <Image
                src={louvrePool}
                alt="Stone blocks in a turquoise pool under a dark lattice dome in Abu Dhabi, with the sea behind."
                fill
                quality={80}
                sizes="(min-width: 1024px) 47vw, 100vw"
                className="object-cover wm-facet__grade"
                style={{ objectPosition: "50% 60%" }}
              />
            </div>
          </div>
          <ul className="wm-why__rows">
            {REASONS.map((r, i) => (
              <li key={r.title} className="wm-why__row" style={{ "--i": i } as React.CSSProperties}>
                <h3 className="wm-h3">
                  <span className="wm-row__in">{r.title}</span>
                </h3>
                <p className="wm-text">{r.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
