"use client";

import { useRef, type CSSProperties } from "react";
import { facetById, toClip, type FacetId } from "@/components/brand/geometry";
import { SiteLink } from "@/components/site-link";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";
import { offerArrival } from "@/lib/passage";

/** Five pieces, and one of them has dropped out. The four that are still in place are the ways back. */
const WAYS: { id: FacetId; label: string; href: string }[] = [
  { id: 1, label: "Home", href: "/" },
  { id: 3, label: "Services", href: "/services" },
  { id: 4, label: "News", href: "/news" },
  { id: 5, label: "Contact", href: "/contact" },
];

/** 103.5 of the 168 units: there its edges come to rest, a hair's breadth from their neighbours'. */
const DROP = 61.607;

/**
 * The middle piece hangs where its own two slopes caught it: between the two standing pieces, whose
 * inner edges run parallel to them. Pointing at a way back lifts it into its place again (CSS).
 */
export function NotFound() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    (_ctx, contextSafe) => {
      const q = gsap.utils.selector(ref);

      // The passage lands the W whole. Then the piece slips.
      const enter = contextSafe!(() => {
        const w = q(".wm-nf__w")[0] as HTMLElement;
        const header = document.querySelector<HTMLElement>(".wm-header");
        const h1 = q(".wm-nf__h")[0] as HTMLElement;
        const loose = q(".wm-nf__loose");
        const base = q(".wm-nf__way[data-f='4'], .wm-nf__way[data-f='5']");
        const labels = q(".wm-nf__label");
        const lines = SplitText.create(h1, { type: "lines", mask: "lines", linesClass: "wm-line" });

        // Until the piece lies still, a pointer that happens to rest on the W does not lift it.
        w.dataset.entering = "";
        const tl = gsap.timeline({
          paused: true,
          onComplete: () => {
            lines.revert();
            gsap.set([header, ...loose, ...base, ...labels].filter(Boolean), { clearProps: "opacity,visibility,transform" });
            void w.offsetWidth;
            delete w.dataset.entering;
          },
        });
        if (header) tl.fromTo(header, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, ease: "power2.out" }, 0);
        tl.fromTo(labels, { opacity: 0 }, { opacity: 1, duration: 0.5, stagger: 0.06, ease: "power2.out" }, 0.5);
        // It holds for a moment, lets go, and jolts the two that catch it.
        tl.fromTo(loose, { y: 0, yPercent: 0 }, { yPercent: DROP, duration: 0.42, ease: "power2.in" }, 1);
        tl.fromTo(base, { xPercent: 0 }, { xPercent: (i) => (i ? 0.9 : -0.9), duration: 0.07, ease: "power2.out" }, 1.4);
        tl.to(base, { xPercent: 0, duration: 0.7, ease: "elastic.out(1, 0.45)" }, 1.47);
        tl.to(loose, { yPercent: DROP - 0.8, duration: 0.09, ease: "power2.out" }, 1.42);
        tl.to(loose, { yPercent: DROP, duration: 0.12, ease: "power2.in" }, 1.51);
        tl.fromTo(lines.lines, { yPercent: 105 }, { yPercent: 0, duration: 0.95, stagger: 0.08, ease: "wm.out" }, 1.36);
        return tl;
      });
      return offerArrival({ seat: q(".wm-nf__w")[0] as HTMLElement, enter });
    },
    { scope: ref },
  );

  return (
    <section ref={ref} className="wm-sec wm-nf" aria-labelledby="wm-nf-h">
      <div className="wm-in wm-nf__in">
        <h1 id="wm-nf-h" className="wm-display wm-nf__h">
          This page <span>does not exist.</span>
        </h1>
        <nav className="wm-nf__w" aria-label="Ways back">
          <div className="wm-nf__loose" style={{ clipPath: toClip(facetById(2).points), "--drop": `${DROP}%` } as CSSProperties} />
          {WAYS.map((w) => (
            <SiteLink key={w.id} href={w.href} className="wm-nf__way" data-f={w.id} style={{ clipPath: toClip(facetById(w.id).points) }}>
              <span className="wm-nf__label">{w.label}</span>
            </SiteLink>
          ))}
        </nav>
      </div>
    </section>
  );
}
