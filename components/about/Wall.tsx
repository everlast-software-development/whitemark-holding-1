"use client";

import { useRef } from "react";
import { FACETS, SERVICE_FACETS, toSvgPoints, VB_H, VIEWBOX, WHITE_M } from "@/components/brand/geometry";
import { SiteLink } from "@/components/site-link";
import { gsap, MQ, ScrollTrigger, useGSAP } from "@/lib/gsap";

const VALUES = [
  { name: "Innovation", text: "We embrace change and continuously develop forward-thinking solutions to keep our clients ahead of industry trends." },
  { name: "Responsibility", text: "We take ownership of our decisions and their impact, committing to ethical practices, regulatory compliance, and positive contributions to society." },
  { name: "Integrity", text: "Trust forms the foundation of all relationships. We operate with transparency, honesty, and accountability." },
  { name: "Excellence", text: "We uphold the highest standards in strategy, operations, and execution, ensuring superior results across every organization we manage." },
  { name: "Empowerment", text: "We enable organizations to reach their full potential by providing the structure, knowledge, and leadership needed to grow with confidence." },
  { name: "Inclusivity", text: "We value diverse perspectives and foster collaborative environments that harness creativity, innovation, and shared growth." },
];

const [consultancy, healthcare, trading] = SERVICE_FACETS;

/** The five facets as one shadow, densest where it touches the ledge. */
const Facets = ({ className }: { className: string }) => (
  <svg className={className} viewBox={VIEWBOX} aria-hidden="true">
    <linearGradient id={className} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={VB_H}>
      <stop stopColor="#ccd7d4" />
      <stop offset="1" stopColor="#b8c7c3" />
    </linearGradient>
    {FACETS.map((f) => (
      <polygon key={f.id} points={toSvgPoints(f.points)} fill={`url(#${className})`} />
    ))}
  </svg>
);

/** Slanted shadows that cross the wall as the reader passes. */
const Shade = () => (
  <div className="wm-ab-shade" aria-hidden="true">
    <i />
  </div>
);

/**
 * The wall of the first screen, seen from close by, and the daylight on it.
 * The story comes first. Then the logo casts its shadow: it leans far over, and
 * as the sun comes round it stands up straight, until the light left between
 * the facets is the white mark. Below its ledge the six values are cut into the
 * stone, laid in bond.
 */
export function Wall() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(ref);
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        q(".wm-ab-shade").forEach((shade) => {
          gsap.fromTo(
            shade.children,
            { x: "16cqw" },
            { x: "-34cqw", ease: "none", scrollTrigger: { trigger: shade, start: "top bottom", end: "bottom top", scrub: true } },
          );
        });

        // The edge of the light crosses the story once, on the slant of the shadows.
        const story = q(".wm-ab-story__say, .wm-ab-story__a, .wm-ab-story__b");
        gsap.fromTo(
          story,
          { "--lit": "0%", "--shrp": 0 },
          {
            "--lit": "100%",
            "--shrp": 100,
            duration: 1.8,
            stagger: 0.25,
            ease: "power2.inOut",
            onComplete: () => story.forEach((el) => el.classList.remove("wm-ab-dark")),
            scrollTrigger: { trigger: story[0], start: "top 80%", once: true },
          },
        );
        story.forEach((el) => el.classList.add("wm-ab-dark"));

        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: { trigger: q(".wm-ab-name__mark")[0], start: "top bottom", end: "center 58%", scrub: 0.5 },
          })
          .fromTo(q(".wm-ab-name__cast"), { skewX: -58, scaleY: 1.24 }, { skewX: 0, scaleY: 1, duration: 1, ease: "power2.out" }, 0)
          .fromTo(q(".wm-ab-name__dusk"), { opacity: 0 }, { opacity: 1, duration: 0.7 }, 0.2)
          .fromTo(q(".wm-ab-name__sharp"), { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.62)
          .fromTo(q(".wm-ab-name__soft"), { opacity: 1 }, { opacity: 0, duration: 0.2 }, 0.78)
          .fromTo(q(".wm-ab-name__white"), { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.7)
          .fromTo(q(".wm-ab-name__say span"), { opacity: 0.28 }, { opacity: 1, duration: 0.2, stagger: 0.14 }, 0.52);

        // The names are cut into the stone: round at first, then with the edge of the chisel.
        const stones = q(".wm-ab-stone");
        gsap.set(stones.flatMap((s) => Array.from(s.children)), { opacity: 0 });
        ScrollTrigger.batch(stones, {
          start: "top 86%",
          once: true,
          onEnter: (batch) =>
            batch.forEach((stone, i) => {
              const [name, text] = Array.from(stone.children);
              gsap
                .timeline({ delay: i * 0.1 })
                .to(name, { opacity: 1, duration: 0.5, ease: "none" }, 0)
                .fromTo(name, { "--shrp": 0, fontWeight: 200 }, { "--shrp": 100, fontWeight: 300, duration: 1.1, ease: "wm.out", clearProps: "--shrp,fontWeight,opacity" }, 0)
                .to(text, { opacity: 1, duration: 0.8, ease: "none", clearProps: "opacity" }, 0.25);
            }),
        });
      });
      return () => {
        mm.revert();
        q(".wm-ab-dark").forEach((el) => el.classList.remove("wm-ab-dark"));
      };
    },
    { scope: ref },
  );

  return (
    <section ref={ref} className="wm-sec wm-ab-wall" aria-labelledby="wm-ab-story">
      <div className="wm-in">
        <div className="wm-ab-story">
          <Shade />
          <h2 id="wm-ab-story" className="wm-kicker">
            Our story
          </h2>
          <p className="wm-display wm-ab-story__say">
            White Mark was founded with a vision to redefine standards in{" "}
            <SiteLink href={consultancy.href!}>Business Consultancy</SiteLink>, <SiteLink href={healthcare.href!}>Healthcare Management</SiteLink>,
            and <SiteLink href={trading.href!}>General Trading</SiteLink>.
          </p>
          <p className="wm-text wm-ab-story__a">
            Our expertise transforms complex operations into streamlined, high-performing systems, ensuring efficiency,
            compliance, and sustainable growth.
          </p>
          <p className="wm-text wm-ab-story__b">
            White Mark is the trusted partner for businesses and healthcare institutions seeking integrated solutions and
            measurable success.
          </p>
        </div>

        <div className="wm-ab-name">
          <div className="wm-ab-name__dusk" aria-hidden="true" />
          <div className="wm-ab-name__text">
            <h2 className="wm-kicker">Our name</h2>
            <p className="wm-display wm-ab-name__say">
              <span>Five facets form a W.</span> <span>The white between them reads as an M.</span>{" "}
              <span>Hence White Mark.</span>
            </p>
          </div>
          <div className="wm-ab-name__mark">
            <div className="wm-ab-name__cast">
              <svg className="wm-ab-name__white" viewBox={VIEWBOX} aria-hidden="true">
                <polygon points={toSvgPoints(WHITE_M)} />
              </svg>
              <Facets className="wm-ab-name__soft" />
              <Facets className="wm-ab-name__sharp" />
            </div>
          </div>
        </div>

        <div className="wm-ab-stones">
          <Shade />
          <h2 className="wm-display wm-ab-stones__h">Core Values</h2>
          <ul>
            {VALUES.map((v) => (
              <li key={v.name} className="wm-ab-stone">
                <h3 className="wm-display">{v.name}</h3>
                <p className="wm-text">{v.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
