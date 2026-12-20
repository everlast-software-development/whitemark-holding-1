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
  points: readonly Pt[];
  /** Intro seed: same point count as `points`, collapsed. */
  seed: readonly Pt[];
  kicker: string;
  label: string;
  /** Scroll "explode" vector in % of the W box. */
  vector: readonly [number, number];
  /** Pointer parallax depth multiplier. */
  depth: number;
  /** Outward unit normal from the mark centre. */
  normal: readonly [number, number];
  /** viewBox that crops this single facet as a glyph. */
  glyph: string;
  row: "top" | "base";
  /** Service link this facet stands for (top row only). */
  href?: string;
  /**
   * Edges that carry the teal frame, as one unbroken run in drawing order.
   * Edge i runs from points[i] to points[i+1]. Leave out to frame every edge.
   */
  frame?: readonly number[];
}

export const FACETS: readonly Facet[] = [
  {
    id: 1,
    points: [[0, 0], [50.5, 0], [55, 13.5], [29.75, 89.25]],
    seed: [[50.5, 0], [50.5, 0], [55, 13.5], [29.75, 89.25]],
    kicker: "Service",
    label: "Business Consultancy",
    vector: [-3, -6],
    depth: 0.9,
    normal: [-0.825, -0.565],
    glyph: "0 0 55 89.25",
    row: "top",
    href: "/services/business-consultancy",
  },
  {
    id: 2,
    points: [[87, 0], [153, 0], [120, 99]],
    seed: [[120, 99], [120, 99], [120, 99]],
    kicker: "Service",
    label: "Healthcare Management",
    vector: [0, -8],
    depth: 0.6,
    normal: [0, -1],
    glyph: "87 0 66 99",
    row: "top",
    href: "/services/healthcare-management",
    frame: [0], // top edge only
  },
  {
    id: 3,
    points: [[189.5, 0], [240, 0], [210.25, 89.25], [185, 13.5]],
    seed: [[189.5, 0], [189.5, 0], [210.25, 89.25], [185, 13.5]],
    kicker: "Service",
    label: "General Trading",
    vector: [3, -6],
    depth: 0.9,
    normal: [0.825, -0.565],
    glyph: "185 0 55 89.25",
    row: "top",
    href: "/services/general-trading",
  },
  {
    id: 4,
    points: [[75.5, 76.5], [106, 168], [56, 168], [50.5, 151.5]],
    seed: [[75.5, 76.5], [75.5, 76.5], [75.5, 76.5], [75.5, 76.5]],
    kicker: "Headquarters",
    label: "Abu Dhabi, UAE",
    vector: [-2.5, 3],
    depth: 1.2,
    normal: [-0.652, 0.758],
    glyph: "50.5 76.5 55.5 91.5",
    row: "base",
    frame: [1, 2, 3], // bottom, corner cut, left side
  },
  {
    id: 5,
    points: [[164.5, 76.5], [189.5, 151.5], [184, 168], [134, 168]],
    seed: [[164.5, 76.5], [164.5, 76.5], [164.5, 76.5], [164.5, 76.5]],
    kicker: "Network",
    label: "International markets",
    vector: [2.5, 3],
    depth: 1.2,
    normal: [0.652, 0.758],
    glyph: "134 76.5 55.5 91.5",
    row: "base",
    frame: [0, 1, 2], // right side, corner cut, bottom
  },
];

export const SERVICE_FACETS = FACETS.filter((f) => f.row === "top");

/** Reveal order used by every staggered facet animation. */
export const FACET_ORDER: readonly FacetId[] = [4, 5, 2, 1, 3];

/** Each edge i (points[i] → points[i+1]) moved by `d`: inward when d > 0, outward when d < 0. */
function offsetEdges(points: readonly Pt[], d: number) {
  const n = points.length;
  let area2 = 0;
  for (let i = 0; i < n; i++) {
    const [x0, y0] = points[i];
    const [x1, y1] = points[(i + 1) % n];
    area2 += x0 * y1 - x1 * y0;
  }
  const sign = area2 > 0 ? 1 : -1;
  return points.map((a, i) => {
    const b = points[(i + 1) % n];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const dx = (b[0] - a[0]) / len;
    const dy = (b[1] - a[1]) / len;
    const nx = -dy * sign * d;
    const ny = dx * sign * d;
    return { px: a[0] + nx, py: a[1] + ny, dx, dy, nx, ny, len };
  });
}

/**
 * Shrink a polygon by `d` (viewBox units), or grow it when `d` is negative:
 * every edge moves by `d` and each vertex becomes the meeting point of its
 * two moved edges.
 */
export function insetPolygon(points: readonly Pt[], d: number): Pt[] {
  const n = points.length;
  const edges = offsetEdges(points, d);
  return points.map((p, i) => {
    const e1 = edges[(i - 1 + n) % n];
    const e2 = edges[i];
    const cross = e1.dx * e2.dy - e1.dy * e2.dx;
    if (Math.abs(cross) < 1e-9) return [round(p[0] + e2.nx), round(p[1] + e2.ny)] as const;
    const t = ((e2.px - e1.px) * e2.dy - (e2.py - e1.py) * e2.dx) / cross;
    return [round(e1.px + e1.dx * t), round(e1.py + e1.dy * t)] as const;
  });
}
const round = (v: number) => Math.round(v * 100) / 100;

/** Gap between a facet's photograph and its teal frame, in viewBox units. */
export const FRAME_GAP = 1.8;
/**
 * SVG path for a facet's teal frame: its framed edges pushed out by
 * FRAME_GAP. A full frame closes with mitred corners; a partial one is an
 * open line whose ends stop square with the photograph's corners.
 */
export function facetFramePath(f: Facet): string {
  const n = f.points.length;
  const run = f.frame ?? f.points.map((_, i) => i);
  const corners = insetPolygon(f.points, -FRAME_GAP);
  const fmt = (p: Pt) => `${p[0]},${p[1]}`;
  if (run.length === n) return `M${corners.map(fmt).join(" L")} Z`;
  const edges = offsetEdges(f.points, -FRAME_GAP);
  const first = edges[run[0]];
  const last = edges[run[run.length - 1]];
  const line: Pt[] = [
    [round(first.px), round(first.py)],
    // Vertex e is where edge e-1 meets edge e.
    ...run.slice(1).map((e) => corners[e]),
    [round(last.px + last.dx * last.len), round(last.py + last.dy * last.len)],
  ];
  return `M${line.map(fmt).join(" L")}`;
}

const pct = (n: number) => `${+n.toFixed(3)}%`;

export const toSvgPoints = (pts: readonly Pt[]) => pts.map(([x, y]) => `${x},${y}`).join(" ");

export const toClip = (pts: readonly Pt[]) =>
  `polygon(${pts.map(([x, y]) => `${pct((x / VB_W) * 100)} ${pct((y / VB_H) * 100)}`).join(", ")})`;

export const facetById = (id: FacetId) => FACETS.find((f) => f.id === id)!;

/**
 * A facet's bounding box as CSS percentages of the W box, padded on every side
 * (as a fraction of the facet's own size) so the image can pan and scale freely.
 */
export const facetBox = (f: Facet, pad = 0.16) => {
  const xs = f.points.map((p) => p[0]);
  const ys = f.points.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs);
  const y0 = Math.min(...ys), y1 = Math.max(...ys);
  const w = x1 - x0, h = y1 - y0;
  return {
    left: pct(((x0 - w * pad) / VB_W) * 100),
    top: pct(((y0 - h * pad) / VB_H) * 100),
    width: pct(((w * (1 + 2 * pad)) / VB_W) * 100),
    height: pct(((h * (1 + 2 * pad)) / VB_H) * 100),
  };
};
