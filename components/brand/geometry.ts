/**
 * White Mark "W" geometry — single source of truth.
 *
 * viewBox 0 0 240 168 (10:7). Every slanted edge runs at dx:dy = 1:3.
 * The five teal facets read as a W; the four white channels between them
 * read as an M — the "white mark". Measured from the official logo PNG
 * (275px, so about ±0.5 unit) and made symmetric about x = 120. The two
 * inner white channels are narrower than the outer two (37 vs 41.5),
 * as in the logo. Swap the points here when the official SVG is available.
 */

export const VB_W = 240;
export const VB_H = 168;
export const VIEWBOX = `0 0 ${VB_W} ${VB_H}`;

export type FacetId = 1 | 2 | 3 | 4 | 5;
type Pt = readonly [number, number];

export interface Facet {
  id: FacetId;
  /** The facet as drawn in the logo. */
  points: readonly Pt[];
  /**
   * The same outline with repeated vertices, so every facet has MORPH_POINTS
   * points and its clip-path can morph into `seed` and `merged`.
   */
  rest: readonly Pt[];
  /** Intro seed: the facet collapsed to a point or an edge. */
  seed: readonly Pt[];
  /**
   * The facet once the white M has closed. Each inner edge slides parallel to
   * itself, along its own 1:3 slope, to the centre line of its channel; the
   * outer edges stay put. The five pieces then tile the W's own outline, the
   * keystone (0,0) (240,0) (184,168) (56,168). Seams are drawn 0.4 units wide
   * of true, so a later facet covers its neighbour and no hairline shows.
   */
  merged: readonly Pt[];
  kicker: string;
  label: string;
  /** viewBox that crops this single facet as a glyph. */
  glyph: string;
  row: "top" | "base";
  /** Service link this facet stands for (top row only). */
  href?: string;
}

export const MORPH_POINTS = 5;

export const FACETS: readonly Facet[] = [
  {
    id: 1,
    points: [[0, 0], [50.5, 0], [55, 13.5], [29.75, 89.25]],
    rest: [[0, 0], [50.5, 0], [55, 13.5], [29.75, 89.25], [29.75, 89.25]],
    seed: [[50.5, 0], [50.5, 0], [55, 13.5], [29.75, 89.25], [29.75, 89.25]],
    merged: [[0, 0], [68.9, 0], [74.775, 17.625], [40.325, 120.975], [40.325, 120.975]],
    kicker: "Service",
    label: "Business Consultancy",
    glyph: "0 0 55 89.25",
    row: "top",
    href: "/services/business-consultancy",
  },
  {
    id: 2,
    points: [[87, 0], [153, 0], [120, 99]],
    rest: [[87, 0], [153, 0], [120, 99], [120, 99], [120, 99]],
    seed: [[120, 99], [120, 99], [120, 99], [120, 99], [120, 99]],
    merged: [[68.1, 0], [171.9, 0], [120, 155.7], [120, 155.7], [120, 155.7]],
    kicker: "Service",
    label: "Healthcare Management",
    glyph: "87 0 66 99",
    row: "top",
    href: "/services/healthcare-management",
  },
  {
    id: 3,
    points: [[189.5, 0], [240, 0], [210.25, 89.25], [185, 13.5]],
    rest: [[189.5, 0], [240, 0], [210.25, 89.25], [210.25, 89.25], [185, 13.5]],
    seed: [[189.5, 0], [189.5, 0], [210.25, 89.25], [210.25, 89.25], [185, 13.5]],
    merged: [[171.1, 0], [240, 0], [199.675, 120.975], [199.675, 120.975], [165.225, 17.625]],
    kicker: "Service",
    label: "General Trading",
    glyph: "185 0 55 89.25",
    row: "top",
    href: "/services/general-trading",
  },
  {
    id: 4,
    points: [[75.5, 76.5], [106, 168], [56, 168], [50.5, 151.5]],
    rest: [[75.5, 76.5], [106, 168], [106, 168], [56, 168], [50.5, 151.5]],
    seed: [[75.5, 76.5], [75.5, 76.5], [75.5, 76.5], [75.5, 76.5], [75.5, 76.5]],
    merged: [[74.375, 16.425], [120.4, 154.5], [120.4, 168], [56, 168], [39.925, 119.775]],
    kicker: "Headquarters",
    label: "Abu Dhabi, UAE",
    glyph: "50.5 76.5 55.5 91.5",
    row: "base",
  },
  {
    id: 5,
    points: [[164.5, 76.5], [189.5, 151.5], [184, 168], [134, 168]],
    rest: [[164.5, 76.5], [189.5, 151.5], [184, 168], [134, 168], [134, 168]],
    seed: [[164.5, 76.5], [164.5, 76.5], [164.5, 76.5], [164.5, 76.5], [164.5, 76.5]],
    merged: [[165.625, 16.425], [200.075, 119.775], [184, 168], [119.6, 168], [119.6, 154.5]],
    kicker: "Network",
    label: "International markets",
    glyph: "134 76.5 55.5 91.5",
    row: "base",
  },
];

/** The white M: the space between the five facets, as one outline. */
export const WHITE_M: readonly Pt[] = [
  [50.5, 0], [87, 0], [120, 99], [153, 0], [189.5, 0], [185, 13.5], [210.25, 89.25], [189.5, 151.5],
  [164.5, 76.5], [134, 168], [106, 168], [75.5, 76.5], [50.5, 151.5], [29.75, 89.25], [55, 13.5],
];

export const SERVICE_FACETS = FACETS.filter((f) => f.row === "top");

/** Reveal order used by every staggered facet animation. */
export const FACET_ORDER: readonly FacetId[] = [4, 5, 2, 1, 3];

const pct = (n: number) => `${+n.toFixed(3)}%`;

export const toSvgPoints = (pts: readonly Pt[]) => pts.map(([x, y]) => `${x},${y}`).join(" ");

export const toClip = (pts: readonly Pt[]) =>
  `polygon(${pts.map(([x, y]) => `${pct((x / VB_W) * 100)} ${pct((y / VB_H) * 100)}`).join(", ")})`;

export const facetById = (id: FacetId) => FACETS.find((f) => f.id === id)!;

/** Bounding box of `pts` in viewBox units, padded on every side as a fraction of its own size. */
const paddedBox = (pts: readonly Pt[], pad: number) => {
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const x0 = Math.min(...xs), y0 = Math.min(...ys);
  const w = Math.max(...xs) - x0, h = Math.max(...ys) - y0;
  return { x: x0 - w * pad, y: y0 - h * pad, w: w * (1 + 2 * pad), h: h * (1 + 2 * pad) };
};

/** The box each photograph fills: its facet plus room to pan and scale. */
const REST_PAD = 0.16;
/** How far the photograph has to overshoot the merged piece. */
const MERGED_PAD = 0.04;

export const facetBox = (f: Facet) => {
  const b = paddedBox(f.points, REST_PAD);
  return {
    left: pct((b.x / VB_W) * 100),
    top: pct((b.y / VB_H) * 100),
    width: pct((b.w / VB_W) * 100),
    height: pct((b.h / VB_H) * 100),
  };
};

/*
 * Rest → merged, driven by one inherited custom property: `--mg` goes from 0
 * (the W) to 1 (the M closed). CSS does the interpolation, so the values stay
 * right through every resize and scroll code only ever writes `--mg`.
 */
const r3 = (n: number) => +n.toFixed(3);
const mix = (a: number, b: number) =>
  Math.abs(b - a) < 1e-6 ? `${r3(a)}%` : `calc(${r3(a)}% + ${r3(b - a)}% * var(--mg, 0))`;

/** The facet's outline. */
export const morphClip = (f: Facet) =>
  `polygon(${f.rest
    .map(([x, y], i) => {
      const [mx, my] = f.merged[i];
      return `${mix((x / VB_W) * 100, (mx / VB_W) * 100)} ${mix((y / VB_H) * 100, (my / VB_H) * 100)}`;
    })
    .join(", ")})`;

/** The photograph's box at rest, the box it has to cover once merged, and how much it grows to do so. */
const mergedPhoto = (f: Facet) => {
  const a = paddedBox(f.points, REST_PAD);
  const b = paddedBox(f.merged, MERGED_PAD);
  return { a, b, grow: Math.max(b.w / a.w, b.h / a.h) - 1 };
};

/** Moves the facet's photograph (sized by `facetBox`) so it covers the merged piece. */
export const morphPhoto = (f: Facet) => {
  const { a, b, grow } = mergedPhoto(f);
  const dx = ((b.x + b.w / 2 - (a.x + a.w / 2)) / a.w) * 100;
  const dy = ((b.y + b.h / 2 - (a.y + a.h / 2)) / a.h) * 100;
  return `translate(calc(${r3(dx)}% * var(--mg, 0)), calc(${r3(dy)}% * var(--mg, 0))) scale(calc(1 + ${r3(grow)} * var(--mg, 0)))`;
};

/** Where that photograph ends up once merged, in viewBox units. */
export const mergedPhotoBox = (f: Facet) => {
  const { a, b, grow } = mergedPhoto(f);
  const w = a.w * (1 + grow), h = a.h * (1 + grow);
  return { x: b.x + (b.w - w) / 2, y: b.y + (b.h - h) / 2, w, h };
};
