"use client";

import Image, { type StaticImageData } from "next/image";
import { useRef } from "react";
import { gsap, MQ, useGSAP } from "@/lib/gsap";
import { PreloadPhoto } from "@/components/preload-photo";

const SIZES = "(min-width: 1024px) 86vw, 150vw";

/**
 * The photograph of an article, and the page that is drawn over it. On desktop it stands still beside
 * the text and nothing here moves: the page's edge is one long 1:3 cut that scrolls with the text, so it
 * passes across the photograph while one reads, until the text has all the room. On small screens,
 * where the photograph leaves with the scroll, the same edge is moved across it on the way out.
 */
export function ArticlePhoto({ src, alt, position, tall }: { src: StaticImageData; alt: string; position: string; tall: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = ref.current!;
      const mm = gsap.matchMedia();
      mm.add(`(max-width: 1023.98px) and ${MQ.motion}`, () => {
        gsap.fromTo(
          el,
          { "--shut": "0px" },
          {
            "--shut": () => `${el.offsetWidth * 0.7}px`,
            ease: "none",
            scrollTrigger: { trigger: el, start: "top top+=64", end: "bottom top+=64", scrub: true, invalidateOnRefresh: true },
          },
        );
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className="wm-nw-shot">
      <PreloadPhoto src={src} sizes={SIZES} />
      <div className="wm-nw-shot__hold">
        <div className="absolute inset-0">
          <Image
            src={src}
            alt={alt}
            fill
            fetchPriority="high"
            sizes={SIZES}
            className="wm-facet__grade wm-nw-shot__img"
            style={{ "--at": position, "--at-tall": tall } as React.CSSProperties}
          />
        </div>
      </div>
      <i className="wm-nw-shot__page" aria-hidden="true" />
    </div>
  );
}
