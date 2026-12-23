import type { StaticImageData } from "next/image";
import burj from "@/public/DUBAI-Burj-Khalifa.jpg";
import port from "@/public/photos/container-port.jpg";
import towers from "@/public/photos/etihad-towers.jpg";
import surgeon from "@/public/photos/surgeon.jpg";
import wing from "@/public/photos/wing-over-city-lights.jpg";
import type { FacetId } from "./geometry";

/**
 * One photograph per pillar, chosen for what that facet stands for. 2 to 5 come from Unsplash (photo ids
 * 1770836037330-9184ab261ed0, 1561702469-c4239ced3f47, 1734009775179-07f428483783, 1542753151-ce9f8deca38d).
 */
export const PILLAR_IMAGES: Record<FacetId, { src: StaticImageData; position: string }> = {
  1: { src: burj, position: "53% 50%" }, // Business Consultancy: the Burj Khalifa
  2: { src: surgeon, position: "62% 45%" }, // Healthcare: surgeon at work
  3: { src: port, position: "78% 55%" }, // General Trading: container port
  4: { src: towers, position: "50% 40%" }, // HQ: Etihad Towers, Abu Dhabi
  5: { src: wing, position: "45% 50%" }, // International: wing over city lights
};

export const PLATE_LABEL =
  "The White Mark W. Its five facets show the Burj Khalifa, a surgeon at work, a container port, the Etihad Towers in Abu Dhabi, and an aircraft wing over city lights.";

export const JOINED_LABEL =
  "The same five photographs with the gaps closed, joined into one image: the Burj Khalifa, a surgeon at work, a container port, the Etihad Towers, and an aircraft wing over city lights.";

/** What each piece of the joined image says when it is opened. Copy is verbatim from whitemarktrading.com. */
export const PIECE_DETAILS: Record<FacetId, { title: string; text: string }> = {
  1: {
    title: "Business Consultancy",
    text: "From planning to execution, we provide comprehensive guidance and management oversight at every stage, ensuring success is built into your operations.",
  },
  2: {
    title: "Healthcare Management",
    text: "Enhance efficiency by optimizing workflows, standardizing processes, and ensuring smooth day-to-day operations.",
  },
  3: {
    title: "General Trading",
    text: "Source high-quality products efficiently with our end-to-end procurement management and quality control processes.",
  },
  4: {
    title: "Abu Dhabi, UAE",
    text: "As a UAE-based parent company, we don’t just provide services — we manage, operate, and scale organizations with precision.",
  },
  5: {
    title: "International markets",
    text: "Navigate new markets confidently with insights, tailored strategies, and operational support that maximize growth potential.",
  },
};
