"use client";

import { getImageProps, type StaticImageData } from "next/image";
import { preload } from "react-dom";

/**
 * Every photograph loads lazily, which for one on the first screen would mean waiting for the styles
 * and the layout. This names it in the page's head, so that it is on its way by then. `sizes` has to
 * be the same as on the image itself, or the browser fetches two files.
 *
 * In development Next.js may still advise loading="eager" for such a photograph: with this it is not needed.
 *
 * A client component on purpose: called on the server, the hint would travel with every prefetched
 * link to the page, and visitors would download photographs of pages they never open.
 */
export function PreloadPhoto({ src, sizes, fetchPriority = "high" }: { src: StaticImageData; sizes: string; fetchPriority?: "high" | "auto" }) {
  const { props } = getImageProps({ src, sizes, alt: "", fill: true });
  preload(props.src, { as: "image", imageSrcSet: props.srcSet, imageSizes: props.sizes, fetchPriority });
  return null;
}
