"use client";

import { useRef } from "react";
import { SiteLink } from "@/components/site-link";
import { gsap, MQ, useGSAP } from "@/lib/gsap";

/**
 * The bronze slab of #services parts like two doors and lets the white in. Each
 * door slides sideways, parallel to its own 1:3 edge; at the end the white
 * between them is the keystone, and the sentence stands complete on its foot.
 */
export function Vision() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const root = ref.current!;
      const mm = gsap.matchMedia();
      mm.add({ motion: MQ.motion, wide: "(min-width: 1024px)" }, (ctx) => {
        const { motion, wide } = ctx.conditions as Record<string, boolean>;
        if (!motion) return;
        const half = () => root.offsetWidth / 2;
        gsap
          .timeline({
            defaults: { ease: "power2.in", duration: 1 },
            scrollTrigger: {
              trigger: root,
              // Open a little before the slab docks, so the sentence is never read half covered.
              start: wide ? "top 70%" : "top 80%",
              end: wide ? "top 20%" : "top 35%",
              scrub: true,
              invalidateOnRefresh: true,
            },
          })
          .fromTo(".wm-door--l", { x: half }, { x: 0 }, 0)
          .fromTo(".wm-door--r", { x: () => -half() }, { x: 0 }, 0);
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <section ref={ref} id="about" className="wm-sec wm-vis" aria-labelledby="wm-vis-h" data-nav="/about">
      <div className="wm-in wm-vis__in">
        <div className="wm-door wm-door--l" aria-hidden="true" />
        <div className="wm-door wm-door--r" aria-hidden="true" />

        <div className="wm-vis__key">
          <p className="wm-kicker">Our vision</p>
          <p className="wm-text wm-vis__lead">
            Our vision is to lead industries by setting new benchmarks in business, healthcare, and trade management.
          </p>
          <h2 id="wm-vis-h" className="wm-display wm-vis__h">
            We aim to create a future where organizations don’t just adapt, they drive change, innovate, and excel.
          </h2>
        </div>

        <div className="wm-mission">
          <h3 className="wm-kicker">Our mission</h3>
          <p className="wm-mission__text">
            We are committed to empowering organizations to achieve their full potential. Our mission is to deliver
            end-to-end management across business consultancy, healthcare operations, and global trading, providing
            strategic guidance, operational oversight, and financial control.
          </p>
          <p className="wm-mission__link">
            <SiteLink href="/about" className="wm-more">
              About White Mark
              <svg viewBox="0 0 12 12" width="11" height="11" className="wm-row__arrow" aria-hidden="true">
                <path d="M1 6 H10.5 M6.5 1.5 L11 6 L6.5 10.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            </SiteLink>
          </p>
        </div>
      </div>
    </section>
  );
}
