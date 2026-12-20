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

ScrollTrigger.config({ ignoreMobileResize: true });
gsap.config({ nullTargetWarn: false });

export const MQ = {
  desk: "(min-width: 1024px) and (min-height: 680px)",
  motion: "(prefers-reduced-motion: no-preference)",
  fine: "(hover: hover) and (pointer: fine)",
} as const;

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export { gsap, ScrollTrigger, SplitText, CustomEase, DrawSVGPlugin, useGSAP };
