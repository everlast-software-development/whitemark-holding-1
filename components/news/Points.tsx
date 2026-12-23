"use client";

import { useRef } from "react";
import type { Article } from "@/components/news/articles";
import { gsap, MQ, useGSAP } from "@/lib/gsap";
import { noWidow } from "./display";

/** The three points of an article, each on a stroke that is parallel to the cut and drawn once (--s, 0 to 1). */
export function Points({ points }: Pick<Article, "points">) {
  const ref = useRef<HTMLUListElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.utils.toArray<HTMLElement>("li", ref.current).forEach((li) =>
          gsap.fromTo(
            li,
            { "--s": 0 },
            { "--s": 1, duration: 1.1, ease: "wm.inOut", scrollTrigger: { trigger: li, start: "top 80%", once: true } },
          ),
        );
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <ul ref={ref} className="wm-nw-pts">
      {points.map((p) => (
        <li key={p.title}>
          <h2>{noWidow(p.title)}</h2>
          <p>{noWidow(p.text)}</p>
        </li>
      ))}
    </ul>
  );
}
