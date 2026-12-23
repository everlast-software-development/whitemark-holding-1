import { FACETS, VIEWBOX, WHITE_M, facetById, toSvgPoints, type FacetId } from "./geometry";

interface WMarkProps extends React.SVGProps<SVGSVGElement> {
  /** Render only these facets. */
  facets?: readonly FacetId[];
  /** Class for the white M between the facets; without it the M is just the ground showing through. */
  mClass?: string;
}

/** The full White Mark "W", drawn from the shared geometry. */
export function WMark({ facets, mClass, ...svg }: WMarkProps) {
  const list = facets ? FACETS.filter((f) => facets.includes(f.id)) : FACETS;
  return (
    <svg viewBox={VIEWBOX} fill="currentColor" aria-hidden="true" focusable="false" {...svg}>
      {/* Drawn first, so the facets cover its edges. */}
      {mClass && <polygon className={mClass} points={toSvgPoints(WHITE_M)} />}
      {list.map((f) => (
        <polygon key={f.id} data-f={f.id} points={toSvgPoints(f.points)} />
      ))}
    </svg>
  );
}

interface GlyphProps extends React.SVGProps<SVGSVGElement> {
  f: FacetId;
  outline?: boolean;
}

/** A single facet, cropped by viewBox — the system's only ornament. */
export function FacetGlyph({ f, outline, ...svg }: GlyphProps) {
  const facet = facetById(f);
  return (
    <svg viewBox={facet.glyph} aria-hidden="true" focusable="false" {...svg}>
      <polygon
        points={toSvgPoints(facet.points)}
        fill={outline ? "transparent" : "currentColor"}
        stroke={outline ? "currentColor" : "none"}
        strokeWidth={outline ? 1 : 0}
        vectorEffect="non-scaling-stroke"
        className="wm-glyph-fill"
      />
    </svg>
  );
}
