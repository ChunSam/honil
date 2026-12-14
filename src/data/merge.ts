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

export function mergeYear(
  base: PolityFeature[],
  overlays: OverlayFeature[],
  year: number,
  theories: TheoryIds,
): PolityFeature[] {
  const active = activeOverlays(overlays, year, theories);
  const rows = normalizeBase(base);
  if (!active.length) return rows;
  const hidden = new Set(active.flatMap((f) => f.properties.replaces));
  const result = rows.filter(
    ({ properties: p }) => !hidden.has(p.id) && !hidden.has(p.wikidata),
  );
  for (const { geometry, properties: p } of active) {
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
