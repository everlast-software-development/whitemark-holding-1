"use client";

import Image from "next/image";
import { useRef } from "react";
import { ARTICLES, articleHref } from "@/components/news/articles";
import { SERVICES } from "@/components/service/services";
import { SiteLink } from "@/components/site-link";
import { gsap, MQ, useGSAP } from "@/lib/gsap";

/** Four photographs in one band, cut 1:3. On small screens the same band is swiped. */
export function News() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(ref);
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const pics = q(".wm-art__pic");
        gsap
          .timeline({
            scrollTrigger: { trigger: q(".wm-news__track")[0], start: "top 76%", once: true },
            onComplete: () => gsap.set(q(".wm-art__zoom"), { clearProps: "transform" }),
          })
          .fromTo(pics, { "--o": 0 }, { "--o": 1, duration: 1.15, stagger: 0.09, ease: "wm.inOut" }, 0)
          .fromTo(q(".wm-art__zoom"), { scale: 1.18 }, { scale: 1, duration: 2, stagger: 0.09, ease: "expo.out" }, 0.25);
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <section ref={ref} id="news" className="wm-sec wm-news" aria-labelledby="wm-news-h" data-nav="/news">
      <div className="wm-in wm-news__in">
        <header className="wm-news__head">
          <h2 id="wm-news-h" className="wm-display wm-news__h">
            News
          </h2>
          <SiteLink href="/news" className="wm-more">
            All news
            <svg viewBox="0 0 12 12" width="11" height="11" className="wm-row__arrow" aria-hidden="true">
              <path d="M1 6 H10.5 M6.5 1.5 L11 6 L6.5 10.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </SiteLink>
        </header>
        <ul className="wm-news__track">
          {ARTICLES.map((a, i) => (
            <li key={a.slug} className="wm-art">
              <div className="wm-art__pic">
                <div className="wm-art__zoom">
                  <Image
                    src={a.photo.src}
                    alt=""
                    fill
                    quality={80}
                    sizes={i ? "(min-width: 1024px) 34vw, 90vw" : "(min-width: 1024px) 50vw, 90vw"}
                    className="object-cover wm-facet__grade wm-art__img"
                    style={{ objectPosition: a.photo.position }}
                  />
                </div>
              </div>
              <p className="wm-label">{SERVICES[a.service - 1].title}</p>
              <h3 className="wm-art__title">
                <SiteLink href={articleHref(a)} className="wm-art__link">
                  {a.title}
                </SiteLink>
              </h3>
              <p className="wm-text wm-art__text">{a.excerpt}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
