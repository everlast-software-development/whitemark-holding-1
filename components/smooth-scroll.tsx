"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { setLenis } from "@/lib/lenis-store";

/**
 * Drives page scrolling with Lenis and keeps GSAP ScrollTrigger in sync.
 * Lenis is skipped entirely when the visitor prefers reduced motion.
 */
export function SmoothScroll() {
  useEffect(() => {
    let alive = true;
    document.fonts?.ready.then(() => alive && ScrollTrigger.refresh());

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return () => {
        alive = false;
      };
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    setLenis(lenis);

    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // In-page anchors scroll through Lenis. It clears the fixed bar by itself: html has scroll-padding-top.
    const onClick = (event: MouseEvent) => {
      const link = (event.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
      if (!link) return;
      const id = link.getAttribute("href");
      if (!id || id === "#") return;
      const target = document.querySelector<HTMLElement>(id);
      if (!target) return;
      event.preventDefault();
      // A link can ask for a slower glide, e.g. to play a scrubbed sequence on the way.
      const asked = Number(link.dataset.scrollDuration) || undefined;
      const easing = asked ? (t: number) => (t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) ** 2) : undefined;
      const screens = Math.abs(target.getBoundingClientRect().top) / window.innerHeight;
      const duration = asked ?? Math.min(2.4, 1.15 + screens * 0.1);
      // The keyboard continues from where the page lands.
      const onComplete = () => {
        if (!target.hasAttribute("tabindex")) target.tabIndex = -1;
        target.focus({ preventScroll: true });
      };
      // One frame later: a mobile menu that closes with this click has started Lenis again by then.
      requestAnimationFrame(() => lenis.scrollTo(target, { duration, easing, onComplete, force: true }));
    };
    document.addEventListener("click", onClick);

    return () => {
      alive = false;
      document.removeEventListener("click", onClick);
      gsap.ticker.remove(tick);
      setLenis(null);
      lenis.destroy();
    };
  }, []);

  return null;
}
