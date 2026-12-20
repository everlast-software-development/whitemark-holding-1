"use client";

import { type RefObject } from "react";
import { gsap, MQ, useGSAP } from "@/lib/gsap";

/**
 * Pulls an element gently toward the pointer while it is within `reach` px
 * of its bounds. Fine pointers with motion allowed only.
 */
export function useMagnetic(ref: RefObject<HTMLElement | null>, { strength = 0.28, max = 8, reach = 24 } = {}) {
  useGSAP(() => {
    const el = ref.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add(`${MQ.fine} and ${MQ.motion}`, () => {
      const toX = gsap.quickTo(el, "x", { duration: 0.4, ease: "power3.out" });
      const toY = gsap.quickTo(el, "y", { duration: 0.4, ease: "power3.out" });
      let engaged = false;

      const onMove = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        const inside =
          e.clientX > r.left - reach && e.clientX < r.right + reach && e.clientY > r.top - reach && e.clientY < r.bottom + reach;
        if (inside) {
          engaged = true;
          const dx = (e.clientX - (r.left + r.width / 2)) * strength;
          const dy = (e.clientY - (r.top + r.height / 2)) * strength;
          toX(gsap.utils.clamp(-max, max, dx));
          toY(gsap.utils.clamp(-max, max, dy));
        } else if (engaged) {
          engaged = false;
          gsap.to(el, { x: 0, y: 0, duration: 0.8, ease: "expo.out", overwrite: true });
        }
      };
      window.addEventListener("pointermove", onMove, { passive: true });
      return () => {
        window.removeEventListener("pointermove", onMove);
        gsap.set(el, { x: 0, y: 0 });
      };
    });
    return () => mm.revert();
  }, { dependencies: [] });
}
