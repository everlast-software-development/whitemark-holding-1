"use client";

import Image, { type StaticImageData } from "next/image";
import { useRef } from "react";
import { gsap, MQ, useGSAP } from "@/lib/gsap";
import { PreloadPhoto } from "@/components/preload-photo";

interface Props {
  src: StaticImageData;
  position: string;
  sizes: string;
  /** Which side of the cut the photograph lies on. */
  side: "right" | "left";
  /** The first photograph of a page: it opens in CSS, as soon as the page is uncovered. */
  first?: boolean;
}

/**
 * A photograph that ends on the page's 1:3 cut. It opens out of that cut once (--o, 0 to 1), and while
 * it passes through the window the picture glides inside it, along the direction of the cut.
 */
export function CutPhoto({ src, position, sizes, side, first }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = ref.current!;
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const glide = () => el.offsetHeight * 0.07;
        gsap.fromTo(
          ".wm-nw-pic__glide",
          { x: () => -glide() / 3, y: () => -glide() },
          {
            x: () => glide() / 3,
            y: glide,
            ease: "none",
            scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true, invalidateOnRefresh: true },
          },
        );
        if (first) return;
        gsap.fromTo(
          el,
          { "--o": 0 },
          { "--o": 1, duration: 1.1, ease: "wm.open", scrollTrigger: { trigger: el, start: "top 88%", once: true } },
        );
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className="wm-nw-pic" data-side={side} data-first={first || undefined}>
      {first && <PreloadPhoto src={src} sizes={sizes} />}
      <div className="wm-nw-pic__glide">
        <Image
          src={src}
          alt=""
          fill
          sizes={sizes}
          fetchPriority={first ? "high" : undefined}
          className="object-cover wm-facet__grade wm-nw-pic__img"
          style={{ objectPosition: position }}
        />
      </div>
    </div>
  );
}
