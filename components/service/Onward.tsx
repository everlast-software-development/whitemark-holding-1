"use client";

import Image from "next/image";
import { useRef, type CSSProperties } from "react";
import { facetById } from "@/components/brand/geometry";
import { PILLAR_IMAGES } from "@/components/brand/pillars";
import { SiteLink } from "@/components/site-link";
import { gsap, MQ, useGSAP } from "@/lib/gsap";
import { SERVICES, serviceHref, type Service } from "./services";

/** A piece as a clip-path of its own box, and that box in units of the W. */
const shape = ({ id }: Service) => {
  const { points } = facetById(id);
  const xs = points.map((p) => p[0]);
  const x0 = Math.min(...xs), w = Math.max(...xs) - x0, h = Math.max(...points.map((p) => p[1]));
  const clip = points.map(([x, y]) => `${(((x - x0) / w) * 100).toFixed(3)}% ${((y / h) * 100).toFixed(3)}%`).join(", ");
  return { "--x": x0, "--w": w, "--h": h, "--clip": `polygon(${clip})` } as CSSProperties;
};

/**
 * The upper row of the W, hanging from the edge of the ground above. The other two services are its
 * pieces, as on the home page. This page's own piece is the one you have just been in: in its place
 * stands the invitation.
 */
export function Onward({ service }: { service: Service }) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(ref);
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        // The pieces come down out of the edge they hang from.
        gsap.fromTo(
          q(".wm-sv-on__drop"),
          { yPercent: -101 },
          { yPercent: 0, duration: 1.4, stagger: 0.12, ease: "wm.out", clearProps: "transform", scrollTrigger: { trigger: q(".wm-sv-on__list")[0], start: "top 78%", once: true } },
        );
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <section ref={ref} className="wm-sec wm-sv-on" aria-label="Our other services">
      <div className="wm-in wm-sv-on__in">
        <p className="wm-display wm-sv-on__say">{service.invitation}</p>
        <ul className="wm-sv-on__list">
          {/* By id: the service comes from the server, so it is a copy of the one in SERVICES. */}
          {SERVICES.filter((s) => s.id !== service.id).map((s) => (
            <li key={s.slug} className="wm-sv-on__item" style={shape(s)}>
              <SiteLink href={serviceHref(s)} className="wm-sv-on__link">
                <span className="wm-sv-on__hang">
                  <span className="wm-sv-on__drop">
                    <Image
                      src={PILLAR_IMAGES[s.id].src}
                      alt=""
                      fill
                      quality={80}
                      sizes="(min-width: 1024px) 34vw, 60vw"
                      className="object-cover wm-facet__grade"
                      style={{ objectPosition: PILLAR_IMAGES[s.id].position }}
                    />
                  </span>
                </span>
                <span className="wm-display wm-sv-on__name">
                  {s.title}{" "}
                  <svg viewBox="0 0 12 12" className="wm-row__arrow" aria-hidden="true">
                    <path d="M1 6 H10.5 M6.5 1.5 L11 6 L6.5 10.5" fill="none" stroke="currentColor" strokeWidth="1.1" />
                  </svg>
                </span>
              </SiteLink>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
