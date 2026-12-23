"use client";

import Image from "next/image";
import { useRef } from "react";
import { brightCorridor, operatingLamp } from "@/components/home/photos";
import { OfferList } from "./OfferList";
import type { Service } from "./services";
import { useCourse } from "./use-course";

/**
 * The lamp's own outline: an ellipse whose short half is SHORT of the long one, leaning by LEAN.
 * --r is its long half and (--cx, --cy) its middle, so it is this lamp at every size.
 */
const SHORT = 0.76;
const LEAN = (-11 * Math.PI) / 180;
const RIM = `polygon(${Array.from({ length: 72 }, (_, i) => {
  const a = (i / 72) * 2 * Math.PI;
  const x = Math.cos(a) * SHORT, y = Math.sin(a);
  const u = x * Math.cos(LEAN) - y * Math.sin(LEAN), v = x * Math.sin(LEAN) + y * Math.cos(LEAN);
  return `calc(var(--cx) + var(--r) * ${u.toFixed(4)}) calc(var(--cy) + var(--r) * ${v.toFixed(4)})`;
}).join(", ")})`;

/**
 * Healthcare Management: from the dark of an operating room into daylight, through the lamp. The light
 * opens at the hub, in the lamp's own outline, and grows until the bright corridor behind it is all
 * there is. The heading stands still and is written twice, white in the room and ink in the light, so
 * the rim is what changes its colour. The offers then come to stand on the corridor's floor.
 */
export function Daylight({ service }: { service: Service }) {
  const ref = useRef<HTMLElement>(null);
  // Fully open before the first offer comes into the window, so no small text ever meets the rim.
  useCourse(ref, (root) => ({ trigger: root, start: "top 12%", endTrigger: root.querySelector("[id^=offers]"), end: "top 94%" }));

  return (
    <section ref={ref} className="wm-sv-lux" aria-labelledby={`wm-sv-offers-${service.id}`}>
      <div className="wm-sv-lux__track">
        <div className="wm-sv-lux__stage">
          <div className="wm-in wm-sv-lux__room">
            <div className="wm-sv-lux__lamp">
              <Image
                src={operatingLamp}
                alt="A large round operating lamp, lit, in a dim room."
                fill
                quality={80}
                sizes="(min-width: 1024px) 100vw, 200vw"
                className="object-cover"
              />
            </div>
            <h2 id={`wm-sv-offers-${service.id}`} className="wm-display wm-sv-h wm-sv-lux__h">
              What We Offer
            </h2>
          </div>
          <div className="wm-in wm-sv-lux__day" style={{ clipPath: RIM }}>
            <Image
              src={brightCorridor}
              alt="A bright curved corridor with tall window fins and a pale stone floor."
              fill
              quality={80}
              sizes="(min-width: 1024px) 110vw, 220vw"
              className="object-cover wm-sv-lux__img"
            />
            <p className="wm-display wm-sv-h wm-sv-lux__h" aria-hidden="true">
              What We Offer
            </p>
          </div>
        </div>
      </div>
      <div id={`offers-${service.id}`} className="wm-sec wm-sv-lux__floor">
        <div className="wm-in wm-sv-lux__in">
          <OfferList service={service} />
        </div>
      </div>
      {/* As long as the room behind the fixed bar is dark. */}
      <i className="wm-sv-lux__tone" data-tone="teal" aria-hidden="true" />
    </section>
  );
}
