"use client";

import { useRef, useState } from "react";
import { FACETS, morphClip, toSvgPoints, VIEWBOX } from "@/components/brand/geometry";
import { SiteLink } from "@/components/site-link";
import { gsap, MQ, useGSAP } from "@/lib/gsap";
import { riseLines } from "@/lib/reveal";

const MAIL = "info@whitemarktrading.com";

/** How closed the W is (--mg, 1 is shut): when it first shows, and once it stands between the two slabs. */
const JOINED = 0.93;
const STANDING = 0.8;

/**
 * The invitation stands on the lower edge of a bronze slab. The slab lifts off the footer, and the W holds the
 * two together: its pieces are joined, with a fine white line between them. Then the lines open, each inner edge
 * at its own 1:3 slope, until the pieces are the logo and the white between them is the M. It is the hero's
 * joining played the other way round, at the reader's own speed.
 */
export function Closing() {
  const ref = useRef<HTMLDivElement>(null);
  const mailRef = useRef<HTMLAnchorElement>(null);
  const [copied, setCopied] = useState(false);

  useGSAP(
    () => {
      const q = gsap.utils.selector(ref);
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const h2 = q(".wm-close__h")[0] as HTMLElement;
        // The hero's headline once more: it rises to stand on the edge while its corners are cut.
        riseLines(h2, "top 88%", () => {
          gsap.fromTo(h2, { "--shrp": 0 }, { "--shrp": 100, duration: 1.4, ease: "power2.inOut" });
        });

        const part = q(".wm-part")[0] as HTMLElement;
        const edge = q(".wm-edge")[0] as HTMLElement;
        const foot = document.querySelector<HTMLElement>(".wm-foot")!;
        gsap
          .timeline({
            scrollTrigger: {
              trigger: part,
              start: () => `top bottom-=${edge.offsetHeight}`,
              // It is the logo a little before the page ends, or at the latest there.
              end: () => `+=${part.offsetHeight + Math.min(part.offsetHeight * 0.6, foot.offsetHeight - 8)}`,
              scrub: true,
              invalidateOnRefresh: true,
            },
          })
          .fromTo(part, { "--mg": JOINED }, { "--mg": STANDING, duration: 0.5, ease: "none" })
          .to(part, { "--mg": 0, duration: 0.5, ease: "power2.inOut" });
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(MAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // No clipboard access: select the address instead.
      if (mailRef.current) window.getSelection()?.selectAllChildren(mailRef.current);
    }
  };

  return (
    <div ref={ref} className="wm-end" data-tone="bronze">
      <section id="contact" className="wm-sec wm-close" aria-labelledby="wm-close-h" data-nav="/contact">
        <div className="wm-in wm-close__in">
          <h2 id="wm-close-h" className="wm-display wm-close__h">
            Start Your Partnership
          </h2>
          <div className="wm-close__top">
            <div className="wm-close__say">
              <p className="wm-text wm-close__text">
                Collaborate with White Mark to build, manage, and scale your organization with confidence, precision,
                and full operational control.
              </p>
              <SiteLink href="/contact" className="wm-btn wm-btn--lg wm-btn--light wm-close__cta">
                <span className="wm-btn__label">Get in Touch</span>
              </SiteLink>
            </div>
            <div className="wm-close__contact">
              <p className="wm-text">We are here to answer any question you may have.</p>
              <a ref={mailRef} href={`mailto:${MAIL}`} className="wm-uline wm-close__mail">
                {MAIL}
              </a>
              <div>
                <button type="button" className="wm-copy" onClick={copy}>
                  <span aria-live="polite">{copied ? "Address copied" : "Copy address"}</span>
                </button>
              </div>
              <div className="wm-close__place">
                <p className="wm-kicker">Find Our Location</p>
                <p className="wm-close__city">Abu Dhabi – UAE</p>
              </div>
            </div>
          </div>
        </div>
      </section>
      <div className="wm-part" aria-hidden="true">
        <div className="wm-part__w">
          {/* The logo's shadow is drawn once and only fades in: a filter on the moving pieces would cost every frame. */}
          {["far", "near"].map((d) => (
            <svg key={d} viewBox={VIEWBOX} className={`wm-part__${d}`}>
              {FACETS.map((f) => (
                <polygon key={f.id} points={toSvgPoints(f.points)} />
              ))}
            </svg>
          ))}
          {FACETS.map((f) => (
            <div key={f.id} style={{ clipPath: morphClip(f) }} />
          ))}
        </div>
      </div>
      <div className="wm-edge" aria-hidden="true" />
    </div>
  );
}
