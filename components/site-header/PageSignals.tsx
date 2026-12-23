"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef } from "react";
import { ScrollTrigger, useGSAP } from "@/lib/gsap";
import { getLenis, headerOffset } from "@/lib/lenis-store";

/** Back and forward restore the old position, also on an address with a #section. */
let goingBack = false;
if (typeof window !== "undefined") window.addEventListener("popstate", () => (goingBack = true));

/**
 * Brings the window to the top before a new page measures itself and sets up its reveals. Next does
 * so too, but only afterwards: until then the browser holds on to whatever both pages share, far down,
 * and everything above it would count as already seen. Render it first in the layout.
 */
export function PageStart() {
  const pathname = usePathname();
  const last = useRef(pathname);
  useLayoutEffect(() => {
    if (last.current === pathname) return;
    last.current = pathname;
    if (!goingBack) window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);
  return null;
}

/**
 * Settles a page once it is shown, and tells the fixed bar what it lies on:
 * `data-tone` on a section sets the bar's colour, `data-nav` moves the marker
 * under the menu to the entry with that address. Render it last on every page: its triggers must
 * be created after the hero's pin.
 */
export function PageSignals() {
  useGSAP(() => {
    const header = document.querySelector<HTMLElement>(".wm-header");
    if (!header) return;
    // One pixel early, so that a link that lands exactly on a section already has its colour.
    const line = (edge: "top" | "bottom") => () => `${edge} ${headerOffset() + 1}px`;

    // The previous page is still in the document, hidden.
    const shown = (selector: string) =>
      Array.from(document.querySelectorAll<HTMLElement>(selector)).filter((el) => el.getClientRects().length > 0);

    // Read from the position, not counted from toggles: ScrollTrigger re-measures without calling them.
    let section = "";
    // Filled one by one, because a trigger that is already active calls back while it is being created.
    const tones: ScrollTrigger[] = [];
    const navs: ScrollTrigger[] = [];
    const sync = () => {
      const y = window.scrollY;
      const tone = tones.find(({ start, end }) => y >= start && y < end)?.trigger as HTMLElement | undefined;
      if (tone) header.dataset.tone = tone.dataset.tone;
      else delete header.dataset.tone;
      const part = navs.findLast(({ start }) => y >= start)?.trigger as HTMLElement | undefined;
      const now = part?.dataset.nav ?? "/";
      if (now !== section) window.dispatchEvent(new CustomEvent<string>("wm:section", { detail: (section = now) }));
    };
    shown("[data-tone]").forEach((trigger) =>
      tones.push(ScrollTrigger.create({ trigger, start: line("top"), end: line("bottom"), onToggle: sync })),
    );
    shown("[data-nav]").forEach((trigger) =>
      navs.push(ScrollTrigger.create({ trigger, start: "top 50%", end: 1e7, onToggle: sync })),
    );
    sync();
    ScrollTrigger.addEventListener("refresh", sync);

    return () => {
      ScrollTrigger.removeEventListener("refresh", sync);
      delete header.dataset.tone;
    };
  });

  // Outside the GSAP context above, so that it does not adopt the triggers it measures.
  useLayoutEffect(() => {
    // Measure now: Next (or the browser, going back) sets the scroll position right after this.
    ScrollTrigger.refresh();
    const arrive = requestAnimationFrame(() => {
      // A #section was found before the hero's pin had added its height, so look for it again.
      const { hash } = window.location;
      if (hash.length > 1 && !goingBack) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "instant" });
      goingBack = false;
      // Lenis takes over the new height and position, and drops a glide that began on the last page.
      const lenis = getLenis();
      lenis?.resize();
      lenis?.stop();
      lenis?.start();
      ScrollTrigger.update();
    });

    return () => cancelAnimationFrame(arrive);
  }, []);

  return null;
}
