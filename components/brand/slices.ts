import { VB_H, VB_W, facetById, mergedPhotoBox, type FacetId } from "./geometry";

/**
 * The joined image as five shapes between four shared edges.
 *
 * Joined, the edges are the zigzag seams of the closed W. Opening a piece folds
 * the ones before it against the keystone's left side and the ones after it
 * against the right, as slices on the same 1:3 slant. Slices keep the character
 * of the facets they come from: the top three are cut to a point at the foot,
 * the two base ones at the head, so they interlock like the logo.
 *
 * Neighbours share an edge, and an edge's points only ever move sideways, so any
 * blend of two states still tiles the keystone: no gap and no overlap, however
 * often a move is interrupted.
 */

/** The pieces from left to right. Even positions are the W's top facets, odd ones its base facets. */
export const SLICE_ORDER: readonly FacetId[] = [1, 4, 2, 5, 3];

/** Width of a closed piece beside an open one, in viewBox units. */
export const SLICE = 12;
/** Height a 1:3 cut takes to cross one slice. */
const CUT = SLICE * 1.5;

const leftSide = (y: number) => y / 3;
const rightSide = (y: number) => VB_W - y / 3;

/** Where the seam between pieces 1 and 4 meets the keystone's left side (mirrored on the right). */
const HEEL = 120.375;
/** Where the tip of piece 2 ends, and where its neighbours first meet above it. */
const TIP = 154.5;
const NOTCH = 17.625;

/** Every height at which an edge can turn, in any state. */
const YS = [...new Set([0, CUT, NOTCH, HEEL - CUT, HEEL, VB_H - CUT, TIP, VB_H])].sort((a, b) => a - b);
const N = YS.length;

/** Joined: the centre lines of the closed channels. Edge `e` runs between pieces `e` and `e + 1`. */
const joinedEdge = (e: number, y: number): number => {
  if (e > 1) return VB_W - joinedEdge(3 - e, y);
  if (y <= NOTCH) return 68.5 + y / 3;
  if (e === 0) return y <= HEEL ? 80.25 - y / 3 : leftSide(y);
  return y <= TIP ? 68.5 + y / 3 : VB_W / 2;
};

/** The same edge with piece `open` opened. `s` is the slice width: SLICE, or 0 to fill the keystone. */
const openEdge = (e: number, open: number, y: number, s: number): number => {
  if (e >= open) return VB_W - openEdge(3 - e, 4 - open, y, s);
  const line = leftSide(y) + (e + 1) * s;
  const headless = e % 2 === 0 && open > e + 1; // the next slice is a base facet: cut its head
  if (headless && y < s * 1.5) return (e + 2) * s - y / 3;
  if (e === 0) return y >= HEEL ? leftSide(y) : Math.min(line, HEEL * (2 / 3) - y / 3);
  if (e === 2 && y > VB_H - s * 1.5) return line - (2 * (y - VB_H + s * 1.5)) / 3; // this one is a top facet: cut its foot
  return line;
};

/** N x-positions for each of the four edges, then a photo box (x, y, w, h) for each of the five pieces. */
export type SliceState = number[];
const BOXES = 4 * N;

export const joinedState = (): SliceState => [
  ...[0, 1, 2, 3].flatMap((e) => YS.map((y) => joinedEdge(e, y))),
  ...SLICE_ORDER.flatMap((id) => {
    const b = mergedPhotoBox(facetById(id));
    return [b.x, b.y, b.w, b.h];
  }),
];

/** `open` is a position in SLICE_ORDER. */
export const openState = (open: number, slice: number): SliceState => {
  const left = (i: number, y: number) => (i === 0 ? leftSide(y) : openEdge(i - 1, open, y, slice));
  const right = (i: number, y: number) => (i === 4 ? rightSide(y) : openEdge(i, open, y, slice));
  return [
    ...[0, 1, 2, 3].flatMap((e) => YS.map((y) => openEdge(e, open, y, slice))),
    ...SLICE_ORDER.flatMap((_, i) => {
      // The box of the heights where the piece has any width, and their neighbours, where it comes to a point.
      const has = YS.map((y) => right(i, y) - left(i, y) > 0.01);
      const ys = YS.filter((_, n) => has[n] || has[n - 1] || has[n + 1]);
      if (!ys.length) return [i < open ? 0 : VB_W - 60, 0, 60, VB_H];
      const x0 = Math.min(...ys.map((y) => left(i, y))) - 1;
      const x1 = Math.max(...ys.map((y) => right(i, y))) + 1;
      return [x0, ys[0], x1 - x0, ys[ys.length - 1] - ys[0]];
    }),
  ];
};

const pct = (n: number, of: number) => `${((n / of) * 100).toFixed(3)}%`;

/** A piece runs this far under its right-hand neighbour, so no hairline shows between them. */
const LAP = 0.4;

export const sliceClip = (s: SliceState, i: number) => {
  const pts: string[] = [];
  const add = (x: number, y: number) => pts.push(`${pct(x, VB_W)} ${pct(y, VB_H)}`);
  if (i < 4) YS.forEach((y, n) => add(s[i * N + n] + LAP, y));
  else [0, VB_H].forEach((y) => add(rightSide(y), y));
  if (i > 0) for (let n = N - 1; n >= 0; n--) add(s[(i - 1) * N + n], YS[n]);
  else [VB_H, 0].forEach((y) => add(leftSide(y), y));
  return `polygon(${pts.join(", ")})`;
};

export const slicePhoto = (s: SliceState, i: number) => {
  const o = BOXES + i * 4;
  return { left: pct(s[o], VB_W), top: pct(s[o + 1], VB_H), width: pct(s[o + 2], VB_W), height: pct(s[o + 3], VB_H) };
};

/** The widest upright column inside the open piece that stands at height `foot` and reaches up to `head`. */
export const copyColumn = (open: number, slice: number, foot: number, head: number, pad: number) => {
  let x0 = 0, x1 = VB_W;
  for (let y = head; y <= foot; y += 2) {
    x0 = Math.max(x0, open === 0 ? leftSide(y) : openEdge(open - 1, open, y, slice));
    x1 = Math.min(x1, open === 4 ? rightSide(y) : openEdge(open, open, y, slice));
  }
  return { left: pct(x0 + pad, VB_W), width: pct(x1 - x0 - 2 * pad, VB_W), bottom: pct(VB_H - foot, VB_H) };
};
