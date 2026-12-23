import files from "./photo-files.json";

const FILES: Record<string, { v: string; w: number[] }> = files;

/**
 * Where next/image finds each size of a photograph: the files `npm run photos` made ahead of time.
 * The master's own address (/_next/static/media/<name>.<hash>.jpg) only says which photograph it is.
 */
export default function photoLoader({ src, width }: { src: string; width: number; quality?: number }) {
  const name = decodeURIComponent(src.slice(src.lastIndexOf("/") + 1).split("?")[0])
    .replace(/\.[^.]+\.\w+$/, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-");
  const photo = FILES[name];
  // Not compressed yet: the master itself. The width only tells Next.js that it was asked for one.
  if (!photo) return `${src}${src.includes("?") ? "&" : "?"}w=${width}`;
  const w = photo.w.find((x) => x >= width) ?? photo.w[photo.w.length - 1];
  return `/photos/web/${name}.${photo.v}-${w}.avif`;
}
