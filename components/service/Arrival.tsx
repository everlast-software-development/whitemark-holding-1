"use client";

import Image from "next/image";
import { useRef, type ReactNode } from "react";
import { facetBox, facetById, toClip } from "@/components/brand/geometry";
import { PILLAR_IMAGES } from "@/components/brand/pillars";
import { gsap, MQ, useGSAP } from "@/lib/gsap";
import { offerArrival } from "@/lib/passage";
import { PreloadPhoto } from "@/components/preload-photo";
import type { Service } from "./services";

const SIZES = "(min-width: 1024px) 60vw, 130vw";

const ALT: Record<number, string> = {
  1: "The Burj Khalifa rising into dark clouds, seen from its foot.",
  2: "A surgeon in mask and cap at work under an operating lamp.",
  3: "A container port from the air: stacked containers, a yellow crane, and a loaded ship at the quay.",
};

function Words({ service, echo, children }: { service: Service; echo?: boolean; children?: ReactNode }) {
  const Title = echo ? "p" : "h1";
  return (
    <div className={`wm-sv-arr__words${echo ? " wm-sv-arr__echo" : ""}`} aria-hidden={echo}>
      <Title id={echo ? undefined : `wm-sv-h1-${service.id}`} className="wm-display wm-sv-arr__h">
        {service.title.split(" ").map((word, i) => (
          <span key={word} className="wm-sv-ln">
            <span>
              {word}
              {i === 0 && " "}
            </span>
          </span>
        ))}
      </Title>
      <div className="wm-sv-arr__say">
        <p className="wm-sv-arr__lead">{service.lead}</p>
        {children}
      </div>
    </div>
  );
}

/**
 * One piece of the W at the scale of a building. `.wm-sv-w` is the box of the whole W, most of it outside
 * the window, so the passage can lower its five stones onto it; only this piece has a photograph to uncover.
 * Healthcare's words run across the piece: a copy inside it repeats them in white, so that its slants are
 * what changes the colour of the letters.
 */
export function Arrival({ service }: { service: Service }) {
  const ref = useRef<HTMLElement>(null);
  const facet = facetById(service.id);
  const image = PILLAR_IMAGES[service.id];

  useGSAP(
    (_ctx, contextSafe) => {
      const root = ref.current!;
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        // Inside the piece the photograph falls behind a little: there is a depth to look into.
        gsap.fromTo(
          q(".wm-sv-w__drift"),
          { yPercent: 0 },
          { yPercent: 9, ease: "none", scrollTrigger: { trigger: root, start: "top top", end: "bottom top", scrub: true } },
        );
      });

      // The words rise in CSS, with or without the passage; coming through it they wait for the piece to land.
      const enter = contextSafe!(() => {
        const header = document.querySelector(".wm-header");
        root.style.setProperty("--late", "0.22s");
        return gsap
          .timeline({
            paused: true,
            onComplete: () => {
              gsap.set(header, { clearProps: "opacity,visibility" });
              root.style.removeProperty("--veil");
            },
          })
          .fromTo(header, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, ease: "power2.out" }, 0)
          .fromTo(root, { "--veil": 1 }, { "--veil": 0, duration: 0.5, ease: "none" }, 0);
      });
      const takeBack = offerArrival({ seat: q(".wm-sv-w")[0] as HTMLElement, cropped: true, enter });

      return () => {
        takeBack();
        mm.revert();
      };
    },
    { scope: ref },
  );

  return (
    <section ref={ref} className="wm-sec wm-sv-arr" aria-labelledby={`wm-sv-h1-${service.id}`}>
      <PreloadPhoto src={image.src} sizes={SIZES} />
      <div className="wm-in wm-sv-arr__in">
        <Words service={service}>
          <p className="wm-sv-arr__on">
            <a href={`#offers-${service.id}`} className="wm-btn wm-btn--lg">
              <span className="wm-btn__label">
                What We Offer
                <svg className="wm-btn__arrow" viewBox="0 0 12 12" width="11" height="11" aria-hidden="true">
                  <path d="M6 1 V10.5 M1.5 6.5 L6 11 L10.5 6.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
                </svg>
              </span>
            </a>
          </p>
        </Words>
        <div className="wm-sv-w">
          <div className="wm-sv-w__piece" style={{ clipPath: toClip(facet.points) }}>
            <div className="wm-sv-w__photo" style={facetBox(facet)}>
              <div className="wm-sv-w__drift">
                <Image
                  src={image.src}
                  alt={ALT[service.id]}
                  fill
                  fetchPriority="high"
                  sizes={SIZES}
                  className="object-cover wm-facet__grade"
                  style={{ objectPosition: image.position }}
                />
              </div>
            </div>
            {service.id === 2 && <Words service={service} echo />}
          </div>
        </div>
      </div>
    </section>
  );
}
