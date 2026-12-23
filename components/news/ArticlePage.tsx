import { ARTICLES, articleHref } from "@/components/news/articles";
import { SERVICES, serviceHref } from "@/components/service/services";
import { SiteLink } from "@/components/site-link";
import { ArticlePhoto } from "./ArticlePhoto";
import { CutPhoto } from "./CutPhoto";
import { noWidow, SHOTS } from "./display";
import { Points } from "./Points";

const Arrow = () => (
  <svg viewBox="0 0 12 12" width="11" height="11" className="wm-row__arrow" aria-hidden="true">
    <path d="M1 6 H10.5 M6.5 1.5 L11 6 L6.5 10.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);

export function ArticlePage({ slug }: { slug: string }) {
  const at = ARTICLES.findIndex((a) => a.slug === slug);
  const article = ARTICLES[at];
  if (!article) return null;
  const next = ARTICLES[(at + 1) % ARTICLES.length];
  const service = SERVICES[article.service - 1];
  const shot = SHOTS[article.slug];
  const [lead, ...before] = article.before;
  const last = article.after[article.after.length - 1];

  return (
    <>
      <article className="wm-nw-art" aria-labelledby="wm-nw-h1">
        <ArticlePhoto src={article.photo.src} alt={shot.alt} position={article.photo.position} tall={shot.tall} />
        <div className="wm-sec">
          <div className="wm-in wm-nw-art__in">
            {/* Keeps every line short of the cut. */}
            <i className="wm-nw-art__cut" aria-hidden="true" />
            <h1 id="wm-nw-h1" className="wm-display wm-nw-art__h">
              {noWidow(article.title)}
            </h1>
            <div className="wm-nw-art__text">
              <p className="wm-nw-art__lead">{noWidow(lead)}</p>
              {before.map((p) => (
                <p key={p}>{noWidow(p)}</p>
              ))}
              <Points points={article.points} />
              {article.after.slice(0, -1).map((p) => (
                <p key={p}>{noWidow(p)}</p>
              ))}
              <p className="wm-nw-art__lead">{noWidow(last)}</p>
            </div>
            <div className="wm-nw-svc">
              <p className="wm-label">Our service</p>
              <h2 className="wm-nw-svc__h">
                <SiteLink href={serviceHref(service)} className="wm-nw-link">
                  {service.title}
                </SiteLink>
              </h2>
              <p className="wm-text">{noWidow(service.lead)}</p>
              <span className="wm-more" aria-hidden="true">
                Learn more <Arrow />
              </span>
            </div>
          </div>
        </div>
      </article>

      <section className="wm-sec wm-nw-next" aria-labelledby="wm-nw-next-h">
        <div className="wm-in wm-nw-next__in">
          <CutPhoto src={next.photo.src} position={SHOTS[next.slug].wide ?? next.photo.position} sizes="(min-width: 1024px) 80vw, 150vw" side="left" />
          <div className="wm-nw-next__say">
            <p className="wm-label">Next article</p>
            <h2 id="wm-nw-next-h" className="wm-display wm-nw-next__h">
              <SiteLink href={articleHref(next)} className="wm-nw-link">
                {noWidow(next.title)}
              </SiteLink>
            </h2>
            <span className="wm-more" aria-hidden="true">
              Read article <Arrow />
            </span>
          </div>
          <SiteLink href="/news" className="wm-more wm-nw-next__all">
            All news <Arrow />
          </SiteLink>
        </div>
      </section>
    </>
  );
}
