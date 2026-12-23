"use client";

import Image from "next/image";
import { useRef } from "react";
import { PieceDetails } from "@/components/brand/PieceDetails";
import { FACETS, FACET_ORDER, VIEWBOX, facetBox, morphClip, morphPhoto, toSvgPoints, type FacetId } from "@/components/brand/geometry";
import { PILLAR_IMAGES, PLATE_LABEL } from "@/components/brand/pillars";
import { signalFacet } from "@/components/site-header/SiteHeader";
import { gsap, MQ, ScrollTrigger, SplitText, useGSAP } from "@/lib/gsap";
import { offerArrival } from "@/lib/passage";
import { PreloadPhoto } from "@/components/preload-photo";

/** Scroll spent closing the M, in viewport heights, before #services starts to rise. */
const MERGE_VH = 0.85;
const MERGE_VH_SMALL = 0.6;

/** The same for the joined image and its details, so that all of them share one file. */
const SIZES = "(min-width: 1024px) 60vw, 100vw";

const byOrder = <T extends Element>(els: T[]) =>
  FACET_ORDER.map((id) => els.find((el) => el.getAttribute("data-f") === String(id))).filter(Boolean) as T[];

export function Hero() {
  const heroRef = useRef<HTMLElement>(null);

  /* ------------------------------------------------------------------ *
   * 1. Entrance: the passage (loading, or coming from another page) lowers
   *    its W onto the plate and uncovers the photographs; the rest of the
   *    hero comes in around it.
   * ------------------------------------------------------------------ */
  useGSAP(
    (_ctx, contextSafe) => {
      const hero = heroRef.current!;
      const q = gsap.utils.selector(hero);

      const enter = contextSafe!(() => {
        const header = document.querySelector<HTMLElement>(".wm-header");
        const h1 = q(".wm-h1")[0] as HTMLElement;
        const lines = SplitText.create(h1, { type: "lines", mask: "lines", linesClass: "wm-line" });

        const intents = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
        // Any intent to move on speeds it up; scrolling is never locked.
        const hurry = () => gsap.to(tl, { timeScale: 4, duration: 0.3 });
        const tl = gsap.timeline({
          paused: true,
          defaults: { ease: "wm.out" },
          onComplete: () => {
            intents.forEach((e) => window.removeEventListener(e, hurry));
            lines.revert();
            gsap.set([header, h1, ...q(".wm-ground, .wm-lead, .wm-cta, .wm-cta .wm-clip__in, .wm-cast__in")].filter(Boolean), {
              clearProps: "opacity,visibility,transform,clipPath,--shrp",
            });
            hero.style.removeProperty("--veil");
          },
        });
        intents.forEach((e) => window.addEventListener(e, hurry, { passive: true, once: true }));

        if (header) tl.fromTo(header, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, ease: "power2.out" }, 0);
        // The passage is plain white; the light on the wall comes up after it.
        tl.fromTo(hero, { "--veil": 1 }, { "--veil": 0, duration: 0.5, ease: "none" }, 0);
        // The baseline draws, and the headline rises to stand on it.
        tl.fromTo(q(".wm-ground"), { scaleX: 0 }, { scaleX: 1, duration: 0.8, ease: "wm.inOut", transformOrigin: "0% 50%" }, 0);
        tl.fromTo(lines.lines, { yPercent: 105 }, { yPercent: 0, duration: 0.95, stagger: 0.08 }, 0.05);
        tl.fromTo(h1, { "--shrp": 0 }, { "--shrp": 100, duration: 1.1, ease: "power2.inOut" }, 0.15);
        // The lead, then the one action.
        tl.fromTo(q(".wm-lead"), { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: "power2.out" }, 0.2);
        tl.fromTo(q(".wm-cta"), { clipPath: "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.6, ease: "wm.inOut" }, 0.28);
        tl.fromTo(q(".wm-cta .wm-clip__in"), { yPercent: 100 }, { yPercent: 0, duration: 0.5 }, 0.5);
        // The W is in its place and lifts off the wall: its shadow comes up under it.
        tl.fromTo(q(".wm-cast__in"), { opacity: 0 }, { opacity: 1, duration: 0.8, ease: "power2.inOut" }, 0.36);
        return tl;
      });

      return offerArrival({ seat: q(".wm-plate")[0] as HTMLElement, enter });
    },
    { scope: heroRef },
  );

  /* ------------------------------------------------------------------ *
   * 2. Scroll: the white M closes, the five photographs become one
   *    keystone, and it is lowered into the matching socket cut in the top
   *    edge of #services. Same sequence on desktop and on phones and
   *    tablets held upright; elsewhere #services does it with its own copy.
   * ------------------------------------------------------------------ */
  useGSAP(
    () => {
      const hero = heroRef.current!;
      const q = gsap.utils.selector(hero);
      const mm = gsap.matchMedia();

      mm.add({ desk: MQ.desk, seat: MQ.seat, motion: MQ.motion, fine: MQ.fine }, (ctx) => {
        const { desk, seat, motion, fine } = ctx.conditions as Record<string, boolean>;
        const services = document.getElementById("services");
        if (!seat || !motion || !services) return;

        const root = document.documentElement;
        const plate = q(".wm-plate")[0] as HTMLElement;
        const h1wrap = q(".wm-h1wrap")[0] as HTMLElement;
        const facetEls = FACETS.map((f) => q(`.wm-facet[data-f="${f.id}"]`)[0] as HTMLElement);
        const clips = byOrder(q(".wm-facet__clip") as HTMLElement[]);

        root.classList.add("wm-seat");

        /*
         * The plate only drops a little; the slab does the travelling. #services
         * enters the viewport when the merge ends (mergeLen) and its top meets the
         * top of the plate exactly as the pin lets go (pinLen). From there the two
         * scroll as one block, so the piece stays seated.
         *
         * A hero taller than the screen (small phones) scrolls normally until its
         * last line is in view, and pins from there (pinStart).
         */
        const pinStart = () => Math.max(0, hero.offsetHeight - window.innerHeight);
        const clamp = gsap.utils.clamp;
        const drop = () =>
          desk
            ? clamp(56, 168, window.innerHeight * 0.14)
            : // Phones: down to the middle of the screen, and always far enough to be seen going down.
              clamp(window.innerHeight * 0.1, 180, (window.innerHeight - plate.offsetHeight) / 2 - (plate.offsetTop - pinStart()));
        const seatTop = () => plate.offsetTop + drop();
        const mergeLen = () => (desk ? MERGE_VH : MERGE_VH_SMALL) * window.innerHeight;
        const pinLen = () => {
          // Measured here because pins are reverted while ScrollTrigger refreshes.
          services.style.marginTop = `${seatTop() - hero.offsetHeight}px`;
          return mergeLen() + hero.offsetHeight - seatTop();
        };
        const mergeEnd = () => pinStart() + mergeLen();
        const pinEnd = () => pinStart() + pinLen();

        const pin = ScrollTrigger.create({
          trigger: hero,
          start: pinStart,
          end: pinEnd,
          pin: true,
          pinSpacing: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          // Always measured first: this also makes ScrollTrigger sort every trigger by its place on
          // the page, so crossing a breakpoint (which re-creates this pin last) stays correct.
          refreshPriority: 1,
        });

        // No scrub lag anywhere: Lenis already smooths, and the plate has to
        // read the same scroll position as the slab on every frame.
        const merge = gsap.timeline({
          defaults: { ease: "none", immediateRender: false },
          scrollTrigger: { trigger: hero, start: pinStart, end: mergeEnd, scrub: true, invalidateOnRefresh: true },
        });
        // The M closes: every inner edge slides, at its own 1:3 slope, to the middle of its channel.
        merge.fromTo(clips, { "--mg": 0 }, { "--mg": 1, duration: 0.62, ease: "power2.inOut", stagger: 0.03 }, 0.04);
        // The shadow the separate pillars throw goes with the gaps it falls in.
        merge.fromTo(".wm-cast", { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.42 }, 0.06);
        if (desk) {
          // The lead lifts away; the headline holds until the pieces have met, then sinks behind the line it stands on.
          merge.fromTo(".wm-intro-block", { y: 0, autoAlpha: 1 }, { y: -32, autoAlpha: 0, duration: 0.3, ease: "power1.in" }, 0.16);
          merge.fromTo(".wm-h1", { yPercent: 0 }, { yPercent: 118, duration: 0.32, ease: "power2.in" }, 0.62);
          // The line retracts into the corner of the W it ends on.
          merge.fromTo(".wm-ground", { clipPath: "inset(0% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 100%)", duration: 0.22, ease: "power2.inOut" }, 0.78);
        } else {
          // The text below clears the way; the headline slides down behind the closed piece.
          merge.fromTo(".wm-cta", { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.26 }, 0.1);
          merge.fromTo(".wm-lead", { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.3 }, 0.18);
          merge.fromTo(h1wrap, { y: 0 }, { y: () => plate.offsetTop - h1wrap.offsetTop + 12, duration: 0.4, ease: "power2.in" }, 0.58);
          merge.fromTo(h1wrap, { opacity: 1 }, { opacity: 0, duration: 0.08 }, 0.9);
        }
        merge.set({}, {}, 1);

        gsap.fromTo(
          plate,
          { y: 0 },
          {
            y: drop,
            ease: "power1.inOut",
            immediateRender: false,
            scrollTrigger: { trigger: hero, start: mergeEnd, end: pinEnd, scrub: true, invalidateOnRefresh: true },
          },
        );

        // Joined from here down: each piece now opens its details (PieceDetails).
        ScrollTrigger.create({
          start: () => pinStart() + mergeLen() * 0.88,
          end: 1e7,
          onToggle: ({ isActive }) => {
            hero.toggleAttribute("data-joined", isActive);
            if (!isActive) window.dispatchEvent(new Event("wm:apart"));
          },
        });

        const teardown = () => {
          root.classList.remove("wm-seat");
          hero.removeAttribute("data-joined");
          services.style.marginTop = "";
        };

        /* ---- Highlight: the lit facet stays bright, the others dim ---- */
        const dims = facetEls.map((el) => el.querySelector<HTMLElement>(".wm-facet__dim")!);
        const atRest = () => pin.progress < 0.02;
        let lit: FacetId | null = null;
        const highlight = (id: FacetId | null) => {
          if (id !== null && !atRest() && !hero.hasAttribute("data-joined")) return;
          if (id === lit) return;
          lit = id;
          FACETS.forEach((f, i) => {
            gsap.to(dims[i], { opacity: id !== null && f.id !== id ? 0.45 : 0, duration: id === null ? 0.6 : 0.45, ease: "power2.out", overwrite: true });
          });
        };

        const listeners: Array<[EventTarget, string, EventListener]> = [];
        const on = (t: EventTarget, type: string, fn: EventListener) => {
          t.addEventListener(type, fn, { passive: true });
          listeners.push([t, type, fn]);
        };
        // One signal for every source: these facets, the header's Services menu, the services rows and the joined pieces.
        on(window, "wm:facet", ((e: CustomEvent<FacetId | null>) => highlight(e.detail)) as EventListener);
        on(window, "scroll", () => {
          if (lit !== null && !atRest() && !hero.hasAttribute("data-joined")) highlight(null);
        });
        if (fine) {
          facetEls.forEach((el, i) => {
            const clip = el.querySelector(".wm-facet__clip")!;
            on(clip, "pointerenter", () => signalFacet(FACETS[i].id));
            on(clip, "pointerleave", () => signalFacet(null));
          });
        }

        return () => {
          listeners.forEach(([t, type, fn]) => t.removeEventListener(type, fn));
          teardown();
        };
      });

      return () => mm.revert();
    },
    { scope: heroRef },
  );

  return (
    <section ref={heroRef} className="wm-hero" aria-labelledby="wm-h1">
      {/* The loader waits for all five. */}
      {FACETS.map((f) => (
        <PreloadPhoto key={f.id} src={PILLAR_IMAGES[f.id].src} sizes={SIZES} fetchPriority={f.id === 2 ? "high" : "auto"} />
      ))}
      <div className="wm-hero__inner">
        <div className="wm-ground" aria-hidden="true" />

        <div className="wm-intro-block">
          <p className="wm-lead">
            White Mark is a UAE-based parent company specializing in the management, operation, and financial
            structuring of healthcare institutions and corporate entities.{" "}
            <span className="wm-lead__em">We build, control, and scale organizations for <span className="whitespace-nowrap">long-term</span> success.</span>
          </p>
          <a href="#services" data-scroll-duration="2.2" className="wm-btn wm-btn--lg wm-cta">
            <span className="wm-clip">
              <span className="wm-clip__in wm-btn__label">
                Explore Our Services
                <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true" className="wm-btn__arrow">
                  <path d="M6 1 V10.5 M1.5 6.5 L6 11 L10.5 6.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
                </svg>
              </span>
            </span>
          </a>
        </div>

        <div className="wm-h1wrap">
          <h1 id="wm-h1" className="wm-h1">
            Take Full Control <br />
            of Your Operations
          </h1>
        </div>

        <div className="wm-plate">
          {/* The pillars stand just off a white wall and throw a soft shadow on it. */}
          <div className="wm-cast" aria-hidden="true">
            <div className="wm-cast__in">
              {["far", "near"].map((d) => (
                <svg key={d} viewBox={VIEWBOX} className={`wm-cast__${d}`}>
                  {FACETS.map((f) => (
                    <polygon key={f.id} points={toSvgPoints(f.points)} />
                  ))}
                </svg>
              ))}
            </div>
          </div>
          <div role="img" aria-label={PLATE_LABEL}>
            {FACETS.map((f) => {
              const img = PILLAR_IMAGES[f.id];
              return (
                <div key={f.id} className="wm-facet" data-f={f.id} aria-hidden="true">
                    <div className="wm-facet__clip" data-f={f.id} style={{ clipPath: morphClip(f) }}>
                      <div className="wm-facet__plate" style={{ ...facetBox(f), transform: morphPhoto(f) }}>
                        <div className="wm-facet__img">
                          <Image
                            src={img.src}
                            alt=""
                            fill
                            placeholder="blur"
                            sizes={SIZES}
                            className="object-cover wm-facet__grade"
                            style={{ objectPosition: img.position }}
                            fetchPriority={f.id === 2 ? "high" : undefined}
                          />
                        </div>
                      </div>
                      <div className="wm-facet__shade" />
                      <div className="wm-facet__dim" />
                    </div>
                </div>
              );
            })}
          </div>
          <PieceDetails />
        </div>
      </div>
    </section>
  );
}
