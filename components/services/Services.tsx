"use client";

import Image from "next/image";
import { useRef } from "react";
import { PieceDetails } from "@/components/brand/PieceDetails";
import { FacetGlyph } from "@/components/brand/WMark";
import { FACETS, facetBox, facetById, morphClip, morphPhoto, toSvgPoints, type FacetId } from "@/components/brand/geometry";
import { JOINED_LABEL, PILLAR_IMAGES } from "@/components/brand/pillars";
import { SERVICES, serviceHref } from "@/components/service/services";
import { signalFacet } from "@/components/site-header/SiteHeader";
import { SiteLink } from "@/components/site-link";
import { gsap, MQ, useGSAP } from "@/lib/gsap";
import { riseLines } from "@/lib/reveal";

/* The W's two base facets, captioned under the base of the joined image. */
const BASE: { id: FacetId; kicker: string; title: string; text: string }[] = [
  {
    id: 4,
    kicker: "Headquarters",
    title: "Abu Dhabi, UAE",
    text: "Based in Abu Dhabi, White Mark provides comprehensive strategic solutions to elevate your corporate success, optimize medical operations, and unlock expansive global trading opportunities.",
  },
  {
    id: 5,
    kicker: "Network",
    title: "International markets",
    text: "Our extensive network spans international markets, allowing your business to operate seamlessly across borders.",
  },
];

/** Hovering or focusing an item lights its piece of the joined image. */
const lightProps = (id: FacetId) => ({
  onPointerEnter: () => signalFacet(id),
  onPointerLeave: () => signalFacet(null),
  onFocus: () => signalFacet(id),
  onBlur: () => signalFacet(null),
});

export function Services() {
  const rootRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const root = rootRef.current!;

      // The facet that is lit, from any source (rows, captions, the joined image, the header menu).
      const onFacet = (e: Event) => {
        const id = (e as CustomEvent<FacetId | null>).detail;
        if (id) root.dataset.lit = String(id);
        else delete root.dataset.lit;
      };
      window.addEventListener("wm:facet", onFacet);

      // Wherever the hero does not lower its own W (phones on their side, short windows):
      // this copy arrives open, closes, and settles into its socket.
      const mm = gsap.matchMedia();
      mm.add({ seat: MQ.seat, motion: MQ.motion }, (ctx) => {
        const { seat, motion } = ctx.conditions as Record<string, boolean>;
        if (seat || !motion) return;
        const tl = gsap.timeline({
          scrollTrigger: { trigger: root, start: "top 88%", end: "top 20%", scrub: 0.4, invalidateOnRefresh: true },
        });
        tl.fromTo(".wm-joined__piece", { "--mg": 0 }, { "--mg": 1, duration: 0.8, ease: "power2.inOut", stagger: 0.03 }, 0);
        tl.fromTo(".wm-joined", { yPercent: -10 }, { yPercent: 0, duration: 0.92, ease: "power1.inOut" }, 0);
      });

      // Below the image everything hangs from its line: once, never scrubbed.
      mm.add(MQ.motion, () => {
        const q = gsap.utils.selector(root);
        riseLines(q(".wm-h2")[0] as HTMLElement, "top 84%");

        // The two captions unroll from the base of the image.
        gsap.fromTo(
          q(".wm-cap"),
          { clipPath: "inset(0% 0% 100% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, stagger: 0.14, ease: "wm.inOut", clearProps: "clipPath", scrollTrigger: { trigger: q(".wm-caps")[0], start: "top 86%", once: true } },
        );

        q(".wm-row").forEach((row) => {
          const s = gsap.utils.selector(row);
          const facet = facetById(Number((row as HTMLElement).dataset.f) as FacetId);
          const title = s(".wm-row__title")[0] as HTMLElement;
          const small = s(".wm-row__text, .wm-row__offers");
          // Clipped only while it moves: the link's ::after has to reach the whole row.
          gsap.set(title, { clipPath: "inset(-12% -5% -22% -5%)" });
          gsap
            .timeline({
              scrollTrigger: { trigger: row, start: "top 84%", once: true },
              onComplete: () => gsap.set([title, s(".wm-row__in"), small], { clearProps: "clipPath,transform,opacity" }),
            })
            .fromTo(row, { "--rule": 0 }, { "--rule": 1, duration: 1.1, ease: "wm.inOut" }, 0)
            .fromTo(s(".wm-row__glyph"), { opacity: 0 }, { opacity: 1, duration: 0.01 }, 0.2)
            .fromTo(
              s(".wm-row__glyph polygon"),
              { attr: { points: toSvgPoints(facet.seed) } },
              { attr: { points: toSvgPoints(facet.rest) }, duration: 0.8, ease: "power4.inOut" },
              0.2,
            )
            .fromTo(s(".wm-row__in"), { yPercent: -135 }, { yPercent: 0, duration: 1, ease: "wm.out" }, 0.25)
            .fromTo(small, { y: -14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, stagger: 0.09, ease: "power3.out" }, 0.45);
        });
      });

      return () => {
        window.removeEventListener("wm:facet", onFacet);
        mm.revert();
      };
    },
    { scope: rootRef },
  );

  return (
    <section ref={rootRef} id="services" className="wm-svcs" aria-labelledby="wm-svcs-h" data-tone="bronze" data-nav="/services">
      {/* The joined image, seated in the slab's socket. Where the hero lowers its
          own photographs into the socket (html.wm-seat), this copy is not drawn. */}
      <div className="wm-joined">
        <div role="img" aria-label={JOINED_LABEL}>
          {FACETS.map((f) => {
            const img = PILLAR_IMAGES[f.id];
            return (
              <div key={f.id} className="wm-joined__piece" data-f={f.id} style={{ clipPath: morphClip(f) }}>
                <div className="wm-joined__photo" style={{ ...facetBox(f), transform: morphPhoto(f) }}>
                  <Image
                    src={img.src}
                    alt=""
                    fill
                    quality={80}
                    placeholder="blur"
                    sizes="(min-width: 1024px) 60vw, 100vw"
                    className="object-cover wm-facet__grade"
                    style={{ objectPosition: img.position }}
                  />
                </div>
              </div>
            );
          })}
        </div>
        <PieceDetails />
      </div>
      <div className="wm-slab" aria-hidden="true" />

      <div className="wm-svcs__inner">
        <header className="wm-svcs__head">
          <p className="wm-kicker">
            <FacetGlyph f={2} width={7} height={10.5} />
            Services
            {/* The pieces are labelled buttons, so only sighted readers need the hint. */}
            <span className="wm-taphint" aria-hidden="true">
              Tap a photo
            </span>
          </p>
          <h2 id="wm-svcs-h" className="wm-h2">
            We understand that modern enterprise requires an integrated approach
          </h2>
          <p className="wm-svcs__intro">
            Discover how White Mark manages and optimizes healthcare institutions and business operations through
            integrated strategies and execution.
          </p>
        </header>

        <div className="wm-caps">
          {BASE.map((b) => (
            <div key={b.id} className="wm-cap" data-f={b.id} {...lightProps(b.id)}>
              <p className="wm-kicker">
                <FacetGlyph f={b.id} width={8} height={13} />
                {b.kicker}
              </p>
              <h3 className="wm-cap__title">{b.title}</h3>
              <p className="wm-cap__text">{b.text}</p>
            </div>
          ))}
        </div>

        <div className="wm-offer">
          <p className="wm-kicker">We provide</p>
          <ul className="wm-rows">
            {SERVICES.map((s) => (
              <li key={s.id} className="wm-row" data-f={s.id} {...lightProps(s.id)}>
                <h3 className="wm-row__title">
                  <FacetGlyph f={s.id} className="wm-row__glyph" />
                  {/* The link's ::after covers the whole row. */}
                  <SiteLink href={serviceHref(s)} className="wm-row__link">
                    <span className="wm-row__in">{s.title}</span>
                  </SiteLink>
                </h3>
                <p className="wm-row__text">{s.lead}</p>
                <div className="wm-row__offers">
                  <p className="wm-kicker">What we offer</p>
                  <ul aria-label={`${s.title}: what we offer`}>
                    {s.offers.map((o) => (
                      <li key={o.title}>{o.title}</li>
                    ))}
                  </ul>
                  <span className="wm-row__more" aria-hidden="true">
                    Learn more
                    <svg viewBox="0 0 12 12" width="11" height="11" className="wm-row__arrow">
                      <path d="M1 6 H10.5 M6.5 1.5 L11 6 L6.5 10.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
                    </svg>
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
