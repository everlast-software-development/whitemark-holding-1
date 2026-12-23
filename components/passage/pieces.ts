import { FACETS, FACET_ORDER, VB_H, VB_W, type FacetId } from "@/components/brand/geometry";

type Pt = readonly [number, number];

/** Where a W stands on screen: the middle of its box, and pixels per unit. */
export interface Box {
  cx: number;
  cy: number;
  s: number;
}

/** How far a piece's teal stone has come in (p) and gone on out (q), both 0 to 1. */
export interface Stone {
  p: number;
  q: number;
}

const REST: readonly (readonly Pt[])[] = FACETS.map((f) => f.rest);
/*
 * The pieces with the white M closed. Unlike `merged` in geometry.ts they meet exactly on the
 * centre lines: the sheet is drawn even-odd, where the slightest overlap would show up white.
 */
const SHUT: readonly (readonly Pt[])[] = [
  [[0, 0], [68.5, 0], [74.375, 17.625], [40.125, 120.375], [40.125, 120.375]],
  [[68.5, 0], [171.5, 0], [120, 154.5], [120, 154.5], [120, 154.5]],
  [[171.5, 0], [240, 0], [199.875, 120.375], [199.875, 120.375], [165.625, 17.625]],
  [[74.375, 17.625], [120, 154.5], [120, 168], [56, 168], [40.125, 120.375]],
  [[165.625, 17.625], [199.875, 120.375], [184, 168], [120, 168], [120, 154.5]],
];

/** Between the logo (0) and the closed W (1). `tall` lengthens the closed standing pieces, for portrait screens. */
export const pieceAt = (i: number, closed: number, tall = 0): Pt[] =>
  REST[i].map(([x, y], k) => {
    const [cx, cy] = SHUT[i][k];
    return [x + (cx - x) * closed, y + (cy + (cy === VB_H ? tall : 0) - y) * closed] as const;
  });

/* Constant along the two slopes of the house. */
const L = ([x, y]: Pt) => x + y / 3;
const M = ([x, y]: Pt) => x - y / 3;

/** The part of a convex outline where f is not negative. */
const cut = (pts: readonly Pt[], f: (p: Pt) => number): Pt[] => {
  const out: Pt[] = [];
  pts.forEach((a, i) => {
    const b = pts[(i + 1) % pts.length];
    const fa = f(a), fb = f(b);
    if (fa >= 0) out.push(a);
    if (fa * fb < 0) {
      const t = fa / (fa - fb);
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  });
  return out;
};

/** A stone slid along its own 1:3 edge, seen through its piece. */
export const stoneIn = (i: number, piece: readonly Pt[], { p, q }: Stone): Pt[] => {
  if (p <= 0 || q >= 1) return [];
  const ys = piece.map((v) => v[1]);
  const top = Math.min(...ys), base = Math.max(...ys);
  const ls = piece.map(L), ms = piece.map(M);
  let out: Pt[] = [...piece];
  if (p < 1) {
    if (i === 0) {
      const end = Math.max(...ls);
      out = cut(out, (v) => end * p - L(v));
    } else if (i === 1) {
      const d = ((base - top) * (1 - p)) / 3;
      out = cut(cut(out, (v) => M(v) - (piece[0][0] + d)), (v) => piece[1][0] - d - L(v));
    } else if (i === 2) {
      const end = Math.min(...ms);
      out = cut(out, (v) => M(v) - (VB_W + (end - VB_W) * p));
    } else if (i === 3) {
      const from = Math.max(...ls), end = Math.min(...ls);
      out = cut(out, (v) => L(v) - (from + (end - from) * p));
    } else {
      const from = Math.min(...ms), end = Math.max(...ms);
      out = cut(out, (v) => from + (end - from) * p - M(v));
    }
  }
  // The hanging pieces let their stone out below, the standing ones above.
  if (q > 0) out = i < 3 ? cut(out, (v) => v[1] - (top + (base - top) * q)) : cut(out, (v) => base - (base - top) * q - v[1]);
  return out;
};

const r2 = (n: number) => +n.toFixed(2);
export const toPath = (pts: readonly Pt[], x = 0, y = 0, s = 1) =>
  pts.length ? `M${pts.map(([a, b]) => `${r2(x + a * s)} ${r2(y + b * s)}`).join("L")}Z` : "";

/** From one box to another as a pure zoom: scale in equal ratios, so every corner travels in a straight line. */
export const zoom = (a: Box, b: Box, u: number): Box => {
  const s = a.s * Math.pow(b.s / a.s, u);
  const k = Math.abs(b.s - a.s) < 0.02 ? u : (s - a.s) / (b.s - a.s);
  return { cx: a.cx + (b.cx - a.cx) * k, cy: a.cy + (b.cy - a.cy) * k, s };
};

/**
 * The closed W that covers a window of w x h, its top edge flush with it. On a portrait screen only as
 * wide as its foot (128 units), with the two standing pieces `tall` units longer, so that all five
 * pieces are on the screen there too.
 */
export const fullBox = (w: number, h: number): { box: Box; tall: number } => {
  const wide = (w + (2 * h) / 3) / VB_W;
  const s = (h / wide <= VB_H ? wide : w / 128) * 1.002;
  return { box: { cx: w / 2, cy: (VB_H / 2) * s, s }, tall: Math.max(0, h / s - VB_H) };
};

/** The W on its own in the middle of the window. */
export const middleBox = (w: number, h: number): Box => ({
  cx: w / 2,
  cy: h / 2,
  s: Math.min(((w < 640 ? 1 : 0.55) * w) / VB_W, (0.64 * h) / VB_H),
});

/** Index of each piece, in the order the W is always built. */
export const ORDER = FACET_ORDER.map((id: FacetId) => id - 1);

/* ---------- Waiting: a stone hangs in its piece and creeps, but never passes a third ---------- */
export const HANG = 0.34;
/** Seconds before the first stone shows. The curve is also in globals.css (wm-pass-hang), for the time before the script runs. */
export const HANG_DELAY = 0.12;
export const hangAt = (t: number) => (t <= HANG_DELAY ? 0 : HANG * (1 - Math.exp(-(t - HANG_DELAY) / 1.1)));

/** The stones at their furthest while waiting, and the corner each one grows from. */
export const TIPS = REST.map((piece, i) => ({
  d: toPath(stoneIn(i, piece, { p: HANG, q: 0 })),
  from: ([[0, 0], [120, 0], [240, 0], [106, 168], [134, 168]] as const)[i],
}));

/** All five pieces of the logo as one path. */
export const LOGO_PATH = REST.map((p) => toPath(p)).join("");
