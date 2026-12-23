import type { RefObject } from "react";
import { gsap, MQ, ScrollTrigger, useGSAP } from "@/lib/gsap";

/**
 * A scene's course: writes --q, 0 to 1, on its root as the reader scrolls. CSS does the rest, so the
 * picture stays right through every resize. Without --q (no script, reduced motion) every part falls
 * back to the state in which it is read.
 */
export function useCourse(ref: RefObject<HTMLElement | null>, course: (root: HTMLElement) => ScrollTrigger.Vars) {
  useGSAP(
    () => {
      const root = ref.current!;
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const write = ({ progress }: { progress: number }) => root.style.setProperty("--q", progress.toFixed(4));
        write({ progress: 0 });
        ScrollTrigger.create({ ...course(root), onUpdate: write, onRefresh: write });
        return () => root.style.removeProperty("--q");
      });
      return () => mm.revert();
    },
    { scope: ref },
  );
}
