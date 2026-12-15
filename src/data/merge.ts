import clipping from "polygon-clipping";
import { geoArea } from "d3-geo";
import type { Feature, Polygon } from "geojson";
import type { Overlay } from "../../scripts/overlay/validate";
import { isActive } from "./epochs.ts";
import type { PolityFeature } from "./loader";

export type OverlayFeature = Feature<
  Polygon | null,
  Pick<
    Overlay["properties"],
    | "id"
    | "wikidata"
    | "name_ko"
    | "name_en"
    | "from"
    | "to"
    | "theory"
    | "clipOnly"
    | "replaces"
    | "reviewed"
    | "note_ko"
    | "confidence"
    | "sources"
    | "unsupportedShare"
    | "unsupportedSegments"
    | "segments"
    | "polityFrom"
    | "polityTo"
  >
>;

export function runtimeOverlays(features: OverlayFeature[], dev: boolean) {
  return dev
    ? features
    : features.filter((f) => f.properties.reviewed === true);
}

type TheoryIds = ReadonlySet<string> | string | null;

export function activeOverlays(
  features: OverlayFeature[],
  year: number,
  theories: TheoryIds,
) {
  return features.filter(
    ({ properties: p }) =>
      isActive(p.from, p.to, year) &&
      (p.theory === null ||
        (typeof theories === "string"
          ? theories === p.theory
          : theories?.has(p.theory))),
  );
}

// globe.gl uses D3 winding. Recipes may traverse their exterior either way.
function globePolygon(geometry: Polygon): Polygon {
  if (geoArea(geometry) > 2 * Math.PI)
    return {
      ...geometry,
      coordinates: geometry.coordinates.map((ring) => ring.slice().reverse()),
    };
  return geometry;
}

export function normalizeBase(base: PolityFeature[]): PolityFeature[] {
  if (base.every((f) => f.properties.source === "cliopatria")) return base;
  return base.map((f) => ({
    ...f,
    properties: { ...f.properties, source: "cliopatria", reviewed: true },
  }));
}

// Local masks subtract disputed land without assigning it to a neighbor.
// Clipping returns CCW shells and CW holes. D3 needs the reverse of both.
function subtractMask(
  row: PolityFeature,
  mask: Polygon,
  p: OverlayFeature["properties"],
): PolityFeature[] {
  const b = row.properties;
  const parts = clipping.difference(
    row.geometry.coordinates as clipping.MultiPolygon | clipping.Polygon,
    mask.coordinates as clipping.Polygon,
  );
  if (!parts.length) return [];
  for (const part of parts) for (const ring of part) ring.reverse();
  const geometry: PolityFeature["geometry"] =
    parts.length === 1
      ? { type: "Polygon", coordinates: parts[0] }
      : { type: "MultiPolygon", coordinates: parts };
  // Keep inherited edges solid, including the distant northern frontier.
  const original =
    row.geometry.type === "Polygon"
      ? row.geometry.coordinates
      : row.geometry.coordinates.flat();
  const edges = new Set(
    original.flatMap((r) =>
      r.slice(1).map((v, i) => JSON.stringify([r[i], v])),
    ),
  );
  const supportedSegments: clipping.Ring[] = [],
    unsupportedSegments: clipping.Ring[] = [];
  for (const ring of parts.flat()) {
    let previous: clipping.Ring[] | undefined;
    for (let i = 1; i < ring.length; i++) {
      const a = ring[i - 1],
        b = ring[i];
      const paths = edges.has(JSON.stringify([a, b]))
        ? supportedSegments
        : unsupportedSegments;
      if (paths !== previous) paths.push([a]);
      paths[paths.length - 1].push(b);
      previous = paths;
    }
  }
  return [
    {
      ...row,
      geometry,
      properties: {
        ...b,
        source: "overlay",
        clipOnly: true,
        from: Math.max(p.from, b.from),
        to: Math.min(p.to, b.to),
        overlayId: JSON.stringify([p.id, b.id, b.from, b.to]),
        theory: p.theory,
        reviewed: p.reviewed,
        confidence: p.confidence,
        note_ko: p.note_ko,
        sources: p.sources,
        unsupportedShare: p.unsupportedShare,
        supportedSegments,
        unsupportedSegments,
      },
    },
  ];
}

export function mergeYear(
  base: PolityFeature[],
  overlays: OverlayFeature[],
  year: number,
  theories: TheoryIds,
): PolityFeature[] {
  const active = activeOverlays(overlays, year, theories);
  const rows = normalizeBase(base);
  if (!active.length) return rows;
  const hidden = new Set(
    active.flatMap((f) => (f.properties.clipOnly ? [] : f.properties.replaces)),
  );
  let result = rows.filter(
    ({ properties: p }) => !hidden.has(p.id) && !hidden.has(p.wikidata),
  );
  for (const { geometry, properties: p } of active) {
    if (!p.clipOnly || !geometry) continue;
    result = result.flatMap((row) =>
      p.replaces.includes(row.properties.id) ||
      p.replaces.includes(row.properties.wikidata)
        ? subtractMask(row, geometry, p)
        : [row],
    );
  }
  for (const { geometry, properties: p } of active) {
    if (p.clipOnly) continue;
    if (!geometry) continue; // A removal has already taken effect above.
    const span = p.wikidata
      ? base.find(
          ({ properties: b }) =>
            b.wikidata === p.wikidata || b.id === p.wikidata,
        )?.properties
      : undefined;
    result.push({
      type: "Feature",
      geometry: globePolygon(geometry),
      properties: {
        source: "overlay",
        reviewed: p.reviewed,
        note_ko: p.note_ko,
        confidence: p.confidence,
        sources: p.sources,
        unsupportedShare: p.unsupportedShare,
        unsupportedSegments: p.unsupportedSegments,
        // Provenance indices refer to the original ring, before D3 winding.
        supportedSegments:
          p.confidence !== 1 && p.unsupportedSegments.length
            ? p.segments
                .filter((s) => !s.unsupported)
                .map(({ start, end }) =>
                  geometry.coordinates[0].slice(start, end + 1),
                )
            : undefined,
        overlayId: p.id,
        theory: p.theory,
        id: p.wikidata ?? p.id,
        name: p.name_ko,
        originalName: p.name_en,
        wikidata: p.wikidata ?? "",
        wikipedia: "",
        from: p.from,
        to: p.to,
        polityFrom: span?.polityFrom ?? p.polityFrom ?? p.from,
        polityTo: span?.polityTo ?? p.polityTo ?? p.to,
      },
    });
  }
  return result;
}
