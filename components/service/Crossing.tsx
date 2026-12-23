"use client";

import Image from "next/image";
import { useRef } from "react";
import { cargoShip } from "@/components/home/photos";
import { OfferList } from "./OfferList";
import type { Service } from "./services";
import { useCourse } from "./use-course";

const Water = ({ alt = "" }: { alt?: string }) => (
  <Image src={cargoShip} alt={alt} fill quality={80} sizes="(min-width: 1024px) 150vw, 235vw" className="object-cover" />
);

/**
 * General Trading: the crossing. Water, ship and words are one plane, and the view travels over it, down
 * with the reader and sideways with --q, until the ship lies on its diagonal and the offers lie
 * alongside, each one further down the hull. Nothing sails.
 */
export function Crossing({ service }: { service: Service }) {
  const ref = useRef<HTMLElement>(null);
  // At rest once the first offer is well in the window.
  useCourse(ref, (root) => ({ trigger: root, start: "top bottom", endTrigger: root.querySelector(".wm-sv-offer"), end: "top 66%" }));

  return (
    <section ref={ref} className="wm-sec wm-sv-sea" aria-labelledby={`wm-sv-offers-${service.id}`} data-tone="teal">
      <div className="wm-sv-sea__plane">
        <div className="wm-sv-sea__water">
          {/* The same water, mirrored at the photograph's left edge: seen only on the way. */}
          <div className="wm-sv-sea__more">
            <Water />
          </div>
          <Water alt="A cargo ship seen from straight above, lying diagonally in dark green water." />
        </div>
        <div className="wm-in wm-sv-sea__in">
          <h2 id={`wm-sv-offers-${service.id}`} className="wm-display wm-sv-h">
            What We Offer
          </h2>
          <div id={`offers-${service.id}`} className="wm-sv-sea__offers">
            <OfferList service={service} />
          </div>
        </div>
      </div>
    </section>
  );
}
