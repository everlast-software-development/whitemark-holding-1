import { gsap, ScrollTrigger, SplitText } from "@/lib/gsap";

/**
 * A heading rises out of its own line, once. The lines are only split when the
 * moment comes, so a late font or a resized window never leaves a stale split.
 * Call it inside useGSAP / gsap.matchMedia, and only when motion is allowed.
 */
export function riseLines(el: HTMLElement | null, start: string, onRise?: (duration: number) => void) {
  if (!el) return;
  gsap.set(el, { opacity: 0 });
  ScrollTrigger.create({
    trigger: el,
    start,
    once: true,
    onEnter: () => {
      const split = SplitText.create(el, { type: "lines", mask: "lines", linesClass: "wm-line" });
      gsap.set(el, { opacity: 1 });
      gsap.fromTo(
        split.lines,
        { yPercent: 105 },
        { yPercent: 0, duration: 1.2, stagger: 0.09, ease: "wm.out", onComplete: () => split.revert() },
      );
      onRise?.(1.2);
    },
  });
}
