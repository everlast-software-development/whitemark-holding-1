"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";
import { VIEWBOX } from "@/components/brand/geometry";
import { setPassage } from "@/lib/passage";
import { createPassage } from "./choreography";
import { LOGO_PATH, TIPS } from "./pieces";

const FIVE = [0, 1, 2, 3, 4];

/**
 * The loading animation and the way from one page to the next (see choreography.ts). The first frame is
 * plain HTML and CSS, shown by the script in the document's head, so it is there before any code is.
 */
export function Passage() {
  const stage = useRef<HTMLDivElement>(null);
  const passage = useRef<ReturnType<typeof createPassage> | null>(null);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const el = stage.current!;
    const made = createPassage(el, (href) => router.push(href));
    passage.current = made;
    setPassage(made.go);
    void made.load();
    // The page underneath keeps still while it is covered.
    const hold = (e: Event) => {
      e.preventDefault();
      e.stopPropagation();
    };
    el.addEventListener("wheel", hold, { passive: false });
    el.addEventListener("touchmove", hold, { passive: false });
    return () => {
      setPassage(null);
      made.kill();
      el.removeEventListener("wheel", hold);
      el.removeEventListener("touchmove", hold);
    };
  }, [router]);

  useLayoutEffect(() => passage.current?.arrived(), [pathname]);

  return (
    <div ref={stage} className="wm-pass" aria-hidden="true">
      <svg className="wm-pass__stage">
        <path data-sheet="" fillRule="evenodd" />
        {FIVE.map((i) => (
          <path key={i} data-pale="" />
        ))}
        {FIVE.map((i) => (
          <path key={i} data-teal="" />
        ))}
      </svg>
      <div className="wm-pass__first" data-first="">
        <svg viewBox={VIEWBOX}>
          <path data-pale="" d={LOGO_PATH} />
          {TIPS.map((tip, i) => (
            <path key={i} data-tip="" d={tip.d} style={{ transformOrigin: `${tip.from[0]}px ${tip.from[1]}px` }} />
          ))}
        </svg>
      </div>
    </div>
  );
}
