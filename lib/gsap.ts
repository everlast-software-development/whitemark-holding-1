"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { CustomEase } from "gsap/CustomEase";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase, DrawSVGPlugin, useGSAP);

// House easing curves, shared by every animated component.
CustomEase.create("wm.out", "0.16, 1, 0.3, 1");
CustomEase.create("wm.inOut", "0.76, 0, 0.24, 1");
// The five pieces of the passage: drawing together, opening out, and a stone sliding away.
CustomEase.create("wm.draw", "0.45, 0, 0.12, 1");
CustomEase.create("wm.open", "0.62, 0, 0.16, 1");
CustomEase.create("wm.leave", "0.5, 0, 0.8, 0.55");

ScrollTrigger.config({ ignoreMobileResize: true });
gsap.config({ nullTargetWarn: false });

export const MQ = {
  desk: "(min-width: 1024px) and (min-height: 680px)",
  /** Where the hero pins and lowers its W into #services: desktop, plus phones and tablets held upright. */
  seat: "(min-width: 1024px) and (min-height: 680px), (max-width: 1023.98px) and (orientation: portrait)",
  motion: "(prefers-reduced-motion: no-preference)",
  fine: "(hover: hover) and (pointer: fine)",
} as const;

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export { gsap, ScrollTrigger, SplitText, CustomEase, DrawSVGPlugin, useGSAP };
