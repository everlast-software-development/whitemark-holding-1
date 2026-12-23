"use client";

import { useRef, type ComponentProps } from "react";
import { gsap, MQ, useGSAP } from "@/lib/gsap";
import { riseLines } from "@/lib/reveal";

/** A section's heading, rising out of its own lines as it comes into the window. */
export function Rise({ className = "", ...rest }: ComponentProps<"h2">) {
  const ref = useRef<HTMLHeadingElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MQ.motion, () => riseLines(ref.current, "top 88%"));
    return () => mm.revert();
  });
  return <h2 ref={ref} className={`wm-display wm-sv-h ${className}`} {...rest} />;
}
