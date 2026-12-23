"use client";

import Image from "next/image";
import { useRef, type CSSProperties } from "react";
import { steelFacade } from "@/components/home/photos";
import { OfferList } from "./OfferList";
import { Rise } from "./Rise";
import type { Service } from "./services";
import { useCourse } from "./use-course";

/**
 * How far each slab stands below (or above) its place at first, in hundredths of the window's height,
 * and when its turn comes. Uneven on purpose: nothing on this facade lines up until the reader scrolls.
 */
const SLABS: ReadonlyArray<readonly [off: number, turn: number]> = [
  [10, 0.2], [-8, 0.1], [16, 0.26], [-5, 0.3],
  [12, 0.22], [-11, 0.34], [20, 0.12], [-4, 0.28],
  [9, 0.36], [-14, 0.06], [15, 0.3], [-7, 0.18],
  [22, 0.24], [-16, 0.32], [8, 0.02], [-12, 0.26],
];
/** The slabs whose foot is left of the window: higher up they lean into it. */
const BEFORE = 4;

/**
 * Business Consultancy: what was out of line comes into line. One facade, cut into slabs along the
 * 1:3 of the mark. Each slides along its own cut until the steel runs on unbroken from slab to slab and
 * their feet stand on one edge, the edge the three offers hang from.
 */
export function Alignment({ service }: { service: Service }) {
  const ref = useRef<HTMLElement>(null);
  // In line just as the offers come into the window.
  useCourse(ref, (root) => ({ trigger: root, start: "top bottom", endTrigger: root.querySelector("[id^=offers]"), end: "top 64%" }));

  return (
    <section ref={ref} className="wm-sec wm-sv-line" aria-labelledby={`wm-sv-offers-${service.id}`}>
      <div className="wm-sv-line__steel" role="img" aria-label="Bands of folded steel crossing in zigzags on a dark facade.">
        {SLABS.map(([off, turn], i) => (
          <div key={i} className="wm-sv-slab" style={{ "--c": i - BEFORE, "--off": off, "--turn": turn } as CSSProperties}>
            <div className="wm-sv-slab__pic">
              <Image src={steelFacade} alt="" fill quality={80} sizes="(min-width: 1024px) 134vw, 170vw" className="object-cover" />
            </div>
          </div>
        ))}
      </div>
      <div id={`offers-${service.id}`} className="wm-in wm-sv-line__in" data-tone="teal">
        <Rise id={`wm-sv-offers-${service.id}`}>What We Offer</Rise>
        <OfferList service={service} />
      </div>
    </section>
  );
}
