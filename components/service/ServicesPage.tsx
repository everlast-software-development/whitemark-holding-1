"use client";

import Image from "next/image";
import { useRef } from "react";
import { facetById, type FacetId } from "@/components/brand/geometry";
import { PILLAR_IMAGES } from "@/components/brand/pillars";
import { SERVICES, serviceHref } from "@/components/service/services";
import { signalFacet } from "@/components/site-header/SiteHeader";
import { SiteLink } from "@/components/site-link";
import { gsap, useGSAP } from "@/lib/gsap";
import { offerArrival } from "@/lib/passage";
import { PreloadPhoto } from "@/components/preload-photo";

/** Pointing at a service, here or in the header's menu, lets its piece down and draws the others up. */
const lightProps = (id: FacetId) => ({
  onPointerEnter: () => signalFacet(id),
  onPointerLeave: () => signalFacet(null),
  onFocus: () => signalFacet(id),
  onBlur: () => signalFacet(null),
});

const SIZES = "(min-width: 1024px) 90vw, 100vw";

/**
 * The upper row of the W at the scale of the window. The heading runs through the pieces: ink on the
 * white, white on the photographs, so each piece carries its own copy of it. Every outline is plain
 * CSS (service.part.css) in lengths of the stage; the script only plays the entrance.
 */
export function ServicesPage() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    (_ctx, contextSafe) => {
      const root = ref.current!;
      const q = gsap.utils.selector(root);

      let lit: FacetId | null = null;
      let entering = false;
      const show = () => {
        if (lit && !entering) root.dataset.lit = String(lit);
        else delete root.dataset.lit;
      };
      const onFacet = (e: Event) => {
        lit = (e as CustomEvent<FacetId | null>).detail;
        show();
      };
      window.addEventListener("wm:facet", onFacet);

      // The passage lowers its W onto the seat. Its two standing pieces leave with their stones; the
      // three hanging ones hold photographs, let go of the W and take the size of the window.
      const enter = contextSafe!(() => {
        const header = document.querySelector<HTMLElement>(".wm-header");
        const seat = q(".wm-so__seat")[0] as HTMLElement;
        const pieces = q(".wm-so__piece") as HTMLElement[];
        const photos = q(".wm-so__photo") as HTMLElement[];
        const texts = q(".wm-so__in-text");
        const unit = seat.offsetWidth / 240;
        // One below the other: the lowest sets off first, so that they do not run into each other.
        const stacked = photos[2].offsetTop > 0;
        entering = true;

        const tl = gsap.timeline({
          paused: true,
          defaults: { ease: "wm.out" },
          onComplete: () => {
            gsap.set([header, ...pieces, ...photos, ...texts, ...q(".wm-so__h span")].filter(Boolean), {
              clearProps: "opacity,visibility,transform,clipPath",
            });
            entering = false;
            show();
          },
        });
        if (header) tl.fromTo(header, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, ease: "power2.out" }, 0);
        pieces.forEach((el, i) => {
          // Both outlines have five corners, so one turns into the other; the photograph goes along with its piece.
          const inLogo = facetById(SERVICES[i].id).rest.map(([x, y]) => [seat.offsetLeft + x * unit, y * unit]);
          const xs = inLogo.map(([x]) => x);
          const picture = photos[i];
          const x = (Math.min(...xs) + Math.max(...xs) - picture.offsetWidth) / 2 - picture.offsetLeft;
          const move = { duration: 1.15, ease: "wm.inOut" };
          const at = 0.28 + (stacked ? (2 - i) * 0.09 : i * 0.05);
          tl.fromTo(
            el,
            // The + drops trailing zeros: GSAP reads "790.90px" as 790.9 of the unit "0px", and ends up ten times too far out.
            { clipPath: `polygon(${inLogo.map(([px, py]) => `${+px.toFixed(2)}px ${+py.toFixed(2)}px`).join(", ")})` },
            { clipPath: getComputedStyle(el).clipPath, ...move },
            at,
          );
          tl.fromTo(picture, { x, y: -picture.offsetTop }, { x: 0, y: 0, ...move }, at);
        });
        tl.fromTo(q(".wm-so__h span"), { yPercent: 104 }, { yPercent: 0, duration: 1.2 }, 0.66);
        tl.fromTo(texts, { autoAlpha: 0, y: -14 }, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.09, ease: "power3.out" }, stacked ? 1.25 : 1.05);
        return tl;
      });
      const withdraw = offerArrival({ seat: q(".wm-so__seat")[0] as HTMLElement, enter });

      return () => {
        window.removeEventListener("wm:facet", onFacet);
        withdraw();
      };
    },
    { scope: ref },
  );

  return (
    <section ref={ref} className="wm-sec wm-so" aria-labelledby="wm-so-h">
      {SERVICES.map((s) => (
        <PreloadPhoto key={s.id} src={PILLAR_IMAGES[s.id].src} sizes={SIZES} fetchPriority={s.id === 2 ? "high" : "auto"} />
      ))}
      <div className="wm-in wm-so__in">
        <h1 id="wm-so-h" className="wm-display wm-so__h">
          <span>Services</span>
        </h1>

        <div className="wm-so__seat" aria-hidden="true">
          <div className="wm-so__row">
            {SERVICES.map((s) => (
              <div key={s.id} className="wm-so__piece" data-f={s.id}>
                <div className="wm-so__photo">
                  <Image
                    src={PILLAR_IMAGES[s.id].src}
                    alt=""
                    fill
                    placeholder="blur"
                    sizes={SIZES}
                    className="object-cover wm-facet__grade wm-so__img"
                    fetchPriority={s.id === 2 ? "high" : undefined}
                  />
                </div>
                <p className="wm-display wm-so__h">
                  <span>Services</span>
                </p>
              </div>
            ))}
          </div>
        </div>

        <ul className="wm-so__list">
          {SERVICES.map((s) => {
            const [first, second] = s.title.split(" ");
            return (
              <li key={s.id} className="wm-so__item" data-f={s.id}>
                <div className="wm-so__in-text">
                  <h2 className="wm-so__title">
                    {/* The link's ::after covers the piece and its text. */}
                    <SiteLink href={serviceHref(s)} className="wm-so__link" {...lightProps(s.id)}>
                      <span className="wm-so__name">{first}</span>{" "}
                      <br />
                      <span className="wm-so__name">{second}</span>
                    </SiteLink>
                  </h2>
                  <p className="wm-so__lead">{s.lead}</p>
                  <span className="wm-so__more" aria-hidden="true">
                    Learn More
                    <svg viewBox="0 0 12 12" width="11" height="11">
                      <path d="M1 6 H10.5 M6.5 1.5 L11 6 L6.5 10.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
                    </svg>
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
