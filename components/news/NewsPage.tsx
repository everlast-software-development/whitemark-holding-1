import type { CSSProperties } from "react";
import { ARTICLES, articleHref } from "@/components/news/articles";
import { SERVICES } from "@/components/service/services";
import { SiteLink } from "@/components/site-link";
import { CutPhoto } from "./CutPhoto";
import { noWidow, SHOTS } from "./display";

/**
 * The band of the home page, stood upright: four photographs, one above the other, and a single 1:3 cut
 * through all of them. Two lie to the right of it, two to the left; the words take the other side.
 */
export function NewsPage() {
  return (
    <section className="wm-sec wm-nw" aria-labelledby="wm-nw-h1">
      <div className="wm-in wm-nw__in">
        <h1 id="wm-nw-h1" className="wm-display wm-nw__h">
          <span>News</span>
        </h1>
        <ul className="wm-nw__list">
          {ARTICLES.map((a, i) => (
            <li key={a.slug} className="wm-nw-row" data-side={i < 2 ? "right" : "left"} style={{ "--i": i } as CSSProperties}>
              <CutPhoto
                src={a.photo.src}
                position={SHOTS[a.slug].wide ?? a.photo.position}
                sizes="(min-width: 1024px) 80vw, (min-width: 640px) 100vw, 150vw"
                side={i < 2 ? "right" : "left"}
                first={i === 0}
              />
              <div className="wm-nw-row__say">
                <p className="wm-label">{SERVICES[a.service - 1].title}</p>
                <h2 className="wm-nw-row__title">
                  <SiteLink href={articleHref(a)} className="wm-nw-link">
                    {noWidow(a.title)}
                  </SiteLink>
                </h2>
                <p className="wm-text wm-nw-row__text">{a.excerpt}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
