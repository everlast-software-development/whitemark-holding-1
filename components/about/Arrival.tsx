"use client";

import Image from "next/image";
import { useRef } from "react";
import { louvreDome } from "@/components/home/photos";
import { gsap, MQ, useGSAP } from "@/lib/gsap";
import { PreloadPhoto } from "@/components/preload-photo";

const SIZES = "(min-width: 1024px) 100vw, 300vw";

/**
 * Three planes: the white sky (the page itself) with the headline in it, the
 * dome, and a stone wall that is already the ground of the next section. The
 * headline comes up from behind the building (in CSS, so it starts with the first
 * paint); on scroll the dome sinks behind the wall, so the reader's own movement
 * makes the depth.
 */
export function Arrival() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const root = ref.current!;
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.fromTo(
          q(".wm-ab-arr__far"),
          { y: 0 },
          { y: () => root.offsetHeight * 0.4, ease: "none", scrollTrigger: { trigger: root, start: "top top", end: "bottom top", scrub: true, invalidateOnRefresh: true } },
        );
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <section ref={ref} className="wm-sec wm-ab-arr" aria-labelledby="wm-ab-h1">
      <PreloadPhoto src={louvreDome} sizes={SIZES} />
      <div className="wm-in wm-ab-arr__in">
        <h1 id="wm-ab-h1" className="wm-display wm-ab-arr__h">
          About <span>White Mark</span>
        </h1>
        <p className="wm-ab-arr__lead">
          As a UAE-based parent company, we don’t just provide services, we manage, operate, and scale organizations with
          precision.
        </p>

        <div className="wm-ab-arr__site">
          <div className="wm-ab-arr__far">
            <div className="wm-ab-arr__rise">
              <Image
                src={louvreDome}
                alt="A wide lattice dome rising behind pale stone walls on Saadiyat Island, Abu Dhabi."
                fill
                fetchPriority="high"
                sizes={SIZES}
                className="wm-ab-arr__img"
              />
            </div>
          </div>
          {/* Drawn in the photograph's own units (900 wide), so the wall fits the building behind it. */}
          <svg className="wm-ab-arr__wall" viewBox="0 400 900 600" aria-hidden="true">
            <path className="wm-ab-far" d="M339 470H521V1000H339Z" />
            <path d="M0 436H340V1000H0ZM520 446H900V1000H520Z" />
            <path className="wm-ab-joint" d="M152 436V1000M340 436V1000M520 446V1000M790 446V1000" />
          </svg>
        </div>
      </div>
    </section>
  );
}
