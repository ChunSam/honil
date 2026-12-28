import { ringBox } from "./ring-box.ts";
import { applyFragments, fragmentVersions } from "./source-fragments.ts";
import { divideRyukyu, ryukyuRule } from "./ryukyu.ts";
import { markPockets, pocketVersions } from "./coastal-pockets.ts";
import { peninsulaVersions } from "./peninsula.ts";
import {
  islandVersions,
  keepVertices,
  markOuterIslands,
  markRomanIslands,
  markEasternIslands,
} from "./roman-islands.ts";
import { contactVersions, markDisplayCuts } from "./display-cuts.ts";
import { heldVersions } from "./held-islands.ts";
import { islandGroupVersions, markIslandGroups } from "./island-groups.ts";
import { fittedVersions } from "./fitted-store.ts";
import { coastDetourVersions, markCoastDetours } from "./coast-detours.ts";
import slivers from "./slivers.json" with { type: "json" };
import { visibleGroups } from "./groups.ts";
import clipping from "polygon-clipping";
import { geoArea, geoDistance } from "d3-geo";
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
    | "relabel"
    | "wholePartsThrough"
    | "islands"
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
  > & { anchors?: { kind: string; layer?: string }[] }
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

type Area = PolityFeature["geometry"];
type Recipe = OverlayFeature["properties"];

// Reverse both shells and holes from polygon-clipping's winding for D3.
function wind(parts: clipping.MultiPolygon) {
  for (const part of parts) for (const ring of part) ring.reverse();
  return parts;
}

function asArea(parts: clipping.MultiPolygon): Area {
  return parts.length === 1
    ? { type: "Polygon", coordinates: parts[0] }
    : { type: "MultiPolygon", coordinates: parts };
}

function maskIntersection(geometry: Area, mask: Polygon) {
  return clipping.intersection(
    geometry.coordinates as clipping.MultiPolygon | clipping.Polygon,
    mask.coordinates as clipping.Polygon,
  );
}

// Match even partial edges at a crossing. Both coordinates are in the
// clipping plane, so test collinearity there, before spherical measurement.
export function covers(
  paths: number[][][],
  a: clipping.Pair,
  b: clipping.Pair,
) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1];
  const epsilon = 1e-10 * Math.hypot(dx, dy);
  const x = (a[0] + b[0]) / 2,
    y = (a[1] + b[1]) / 2;
  return paths.some((path) =>
    path.some(([u, v], i) => {
      if (!i) return false;
      const [w, z] = path[i - 1];
      return (
        x >= Math.min(u, w) - 1e-10 &&
        x <= Math.max(u, w) + 1e-10 &&
        y >= Math.min(v, z) - 1e-10 &&
        y <= Math.max(v, z) + 1e-10 &&
        Math.abs(dx * (v - y) - dy * (u - x)) <= epsilon &&
        Math.abs(dx * (z - y) - dy * (w - x)) <= epsilon
      );
    }),
  );
}

function partsOf(geometry: Area) {
  return (
    geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates
  ) as clipping.MultiPolygon;
}

function wholeParts(p: Recipe, year: number) {
  return p.wholePartsThrough !== undefined && year <= p.wholePartsThrough;
}

// Conflict checks and SVGs need only the selected footprint.
export function relabelFootprint(
  geometry: Area,
  mask: Polygon,
  p: Recipe,
  year: number,
) {
  const selected = wholeParts(p, year)
    ? partsOf(geometry).filter(
        (coordinates) =>
          maskIntersection({ type: "Polygon", coordinates }, mask).length,
      )
    : maskIntersection(geometry, mask);
  if (selected.length && p.islands) selected.push(...p.islands);
  return selected;
}

function relabel(
  row: PolityFeature,
  mask: Polygon,
  p: Recipe,
  year: number,
): PolityFeature[] {
  const outside: clipping.MultiPolygon = [],
    inside: clipping.MultiPolygon = [];
  const original = partsOf(row.geometry);
  // Clip each touched component directly against the same mask. Passing the
  // entire multipart row to difference can dissolve unrelated islands.
  for (const part of original) {
    const cut = maskIntersection({ type: "Polygon", coordinates: part }, mask);
    if (!cut.length) {
      outside.push(part);
      continue;
    }
    // A separate base component already has its own frontier. Recutting
    // it along a finer river would leave isolated fragments behind.
    if (wholeParts(p, year)) {
      inside.push(part);
      continue;
    }
    inside.push(...wind(cut));

    outside.push(
      ...wind(clipping.difference(part, mask.coordinates as clipping.Polygon)),
    );
  }
  if (!inside.length) return [row];
  if (p.islands) inside.push(...p.islands);
  const inherited = original.flat();
  let total = 0,
    unsupported = 0;
  // polygon-clipping removes collinear vertices, including transitions
  // between a supported river and an unsupported straight continuation.
  const transitions = p.unsupportedSegments.flatMap((path) => [
    path[0],
    path[path.length - 1],
  ]);
  const paths = outline(
    inside,
    (a, b) => {
      const dashed =
        covers(p.unsupportedSegments, a, b) && !covers(inherited, a, b);
      const length = geoDistance(a, b);
      total += length;
      if (dashed) unsupported += length;
      return dashed;
    },
    transitions,
  );
  const key = JSON.stringify([
    row.id,
    row.properties.row,
    wholeParts(p, year),
    p.id,
    row.properties.id,
    row.properties.from,
    row.properties.to,
  ]);
  const feature: PolityFeature = {
    type: "Feature",
    geometry: asArea(inside),
    properties: {
      ...overlayProperties(p),
      relabel: true,
      lineage: row.properties.row === undefined ? [] : [row.properties.row],
      overlayId: key,
      unsupportedShare: unsupported / total,
      ...paths,
      supportedSegments:
        unsupported || p.confidence === 1 ? paths.supportedSegments : undefined,
    },
  };
  return outside.length
    ? [{ ...row, id: key, geometry: asArea(outside) }, feature]
    : [feature];
}

// Retain the input for display fitting. Applying the southern buffer before
// fitting would disable smoothing along the entire shared northern frontier.
const southernMasks = new WeakMap<
  PolityFeature["properties"],
  { row: PolityFeature; mask: Polygon; p: Recipe }
>();
export function southernMask(f: PolityFeature) {
  return southernMasks.get(f.properties);
}
export function clipSouthernDisplay(
  f: PolityFeature,
  source: NonNullable<ReturnType<typeof southernMask>>,
) {
  const parts = subtractMask(f, source.mask, source.p, false);
  if (parts.length !== 1)
    throw new Error("Southern buffer removed the entire polity");
  return parts[0];
}
function subtractMask(
  row: PolityFeature,
  mask: Polygon,
  p: Recipe,
  logical = true,
): PolityFeature[] {
  const b = row.properties;
  const parts = wind(
    clipping.difference(
      row.geometry.coordinates as clipping.MultiPolygon | clipping.Polygon,
      mask.coordinates as clipping.Polygon,
    ),
  );
  if (!parts.length) return [];
  const geometry = asArea(parts);
  // Keep inherited edges solid, including the distant northern frontier.
  const original =
    row.geometry.type === "Polygon"
      ? row.geometry.coordinates
      : row.geometry.coordinates.flat();
  if (!logical) {
    for (const part of parts)
      for (const [i, r] of part.entries()) {
        part[i] = original.reduce<clipping.Ring>(
          (ring, source) => keepVertices(ring, source as clipping.Ring),
          r,
        );
      }
  }
  const edges = new Set(
    original.flatMap((r) =>
      r.slice(1).map((v, i) => JSON.stringify([r[i], v])),
    ),
  );
  const { supportedSegments, unsupportedSegments } = outline(
    parts,
    (a, b) => !edges.has(JSON.stringify([a, b])),
  );
  const result: PolityFeature = {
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
  };
  if (logical && p.id === "goguryeo-south-han")
    southernMasks.set(result.properties, { row, mask, p });
  return [result];
}

export function splitEdges<T extends number[]>(ring: T[], points: T[]) {
  const result = [ring[0]];
  // A point on an edge lies in its extent. Drop the rest before measuring.
  const [west, south, east, north] = ringBox(ring);
  points = points.filter(
    ([u, v]) =>
      u > west - 1e-6 &&
      u < east + 1e-6 &&
      v > south - 1e-6 &&
      v < north + 1e-6,
  );
  if (!points.length) return ring.slice();
  for (let i = 1; i < ring.length; i++) {
    const [x, y] = ring[i - 1],
      b = ring[i],
      dx = b[0] - x,
      dy = b[1] - y;
    const length = Math.hypot(dx, dy);
    const left = Math.min(x, b[0]) - 1e-6,
      right = Math.max(x, b[0]) + 1e-6,
      bottom = Math.min(y, b[1]) - 1e-6,
      top = Math.max(y, b[1]) + 1e-6;
    const distance = ([u, v]: T) => ((u - x) * dx + (v - y) * dy) / length;
    const interior = points.filter(
      (p) =>
        p[0] > left &&
        p[0] < right &&
        p[1] > bottom &&
        p[1] < top &&
        Math.abs((p[0] - x) * dy - (p[1] - y) * dx) < 1e-10 * length &&
        distance(p) > 1e-10 &&
        distance(p) < length - 1e-10,
    );
    for (const p of interior.sort((a, b) => distance(a) - distance(b))) {
      const last = result[result.length - 1];
      if (p[0] !== last[0] || p[1] !== last[1]) result.push(p);
    }
    result.push(b);
  }
  return result;
}

function outline(
  parts: clipping.MultiPolygon,
  dashed: (a: clipping.Pair, b: clipping.Pair) => boolean,
  transitions: clipping.Pair[] = [],
) {
  const supportedSegments: clipping.Ring[] = [],
    unsupportedSegments: clipping.Ring[] = [];
  for (const original of parts.flat()) {
    const ring = transitions.length
      ? splitEdges(original, transitions)
      : original;
    let previous: clipping.Ring[] | undefined;
    for (let i = 1; i < ring.length; i++) {
      const a = ring[i - 1],
        b = ring[i];
      const paths = !dashed(a, b) ? supportedSegments : unsupportedSegments;
      if (paths !== previous) paths.push([a]);
      paths[paths.length - 1].push(b);
      previous = paths;
    }
  }
  return { supportedSegments, unsupportedSegments };
}

// A coastal union can bury a previously inherited edge. Restrict the
// solid stroke to the new exterior without restroking an overlay cut.
export function fittedBaseSegments(
  geometry: Area,
  inherited: number[][][],
  masks: number[][][],
) {
  const key = (a: number[], b: number[]) =>
    [a.join(), b.join()].sort().join("|");
  const edges = new Set(
    inherited.flatMap((path) => path.slice(1).map((b, i) => key(path[i], b))),
  );
  return outline(
    partsOf(geometry),
    (a, b) =>
      !edges.has(key(a, b)) && !covers(masks, a, b) && !covers(inherited, a, b),
  ).supportedSegments;
}

function overlayProperties(
  p: Recipe,
  span?: PolityFeature["properties"],
): PolityFeature["properties"] {
  return {
    source: "overlay",
    ...(p.anchors?.[0]?.kind === "island" ? { islandSupplement: true } : {}),
    ...(p.anchors?.[0]?.kind === "island" && p.anchors[0].layer === "land"
      ? { landContour: true }
      : {}),
    reviewed: p.reviewed,
    note_ko: p.note_ko,
    confidence: p.confidence,
    sources: p.sources,
    unsupportedShare: p.unsupportedShare,
    unsupportedSegments: p.unsupportedSegments,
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
  };
}

export function recipeVersion(p: Recipe, year: number) {
  return JSON.stringify([p.id, wholeParts(p, year)]);
}

function bounds(parts: clipping.MultiPolygon) {
  let west = Infinity,
    east = -Infinity,
    south = Infinity,
    north = -Infinity;
  for (const [shell] of parts)
    for (const [x, y] of shell) {
      west = Math.min(west, x);
      east = Math.max(east, x);
      south = Math.min(south, y);
      north = Math.max(north, y);
    }
  return { west, east, south, north };
}

// Group residuals already exclude full effective children. Cutting each visible
// cap also updates nested residuals: (G − M) − O = (G − O) − (M − O).
// This avoids exposing the group again where a member was clipped.
function preferOverlays(rows: PolityFeature[]) {
  const fills = rows
    .filter((f) => f.properties.source === "overlay")
    .map((f) => {
      const parts = partsOf(f.geometry);
      return { f, parts, ...bounds(parts) };
    });
  if (!fills.length) return rows;
  const notes = new Map<
    PolityFeature,
    NonNullable<PolityFeature["properties"]["overlaps"]>
  >();
  function note(f: PolityFeature, other: PolityFeature) {
    const list = notes.get(f) ?? [];
    const { id, name, relabel } = other.properties;
    list.push({ id, name, relabel });
    notes.set(f, list);
  }
  const clipped = rows.flatMap((row) => {
    if (row.properties.source === "overlay") return [row];
    let original = partsOf(row.geometry);
    const box = bounds(original);
    const candidates = fills.filter(({ f, west, east, south, north }) => {
      if (
        west >= box.east ||
        east <= box.west ||
        south >= box.north ||
        north <= box.south
      )
        return false;
      // The other fragment of this very split is already disjoint.
      return !f.properties.relabel || row.id !== f.properties.overlayId;
    });
    // Relabel fragments can end midway along a shared edge (1636 Joseon).
    // Split the base at those crossings before the clipping sweep.
    const crossings = candidates.flatMap((m) =>
      m.f.properties.relabel ? m.parts.flat(2) : [],
    );
    if (crossings.length)
      original = original.map((poly) =>
        poly.map((r) => splitEdges(r, crossings)),
      );
    const masks = candidates.filter(({ f, parts }) => {
      const overlap = clipping.intersection(parts, original);
      if (!overlap.length) return false;
      if (geoArea(asArea(wind(overlap))) * 6371 ** 2 > 1000) {
        note(f, row);
        note(row, f);
      }
      return true;
    });
    if (!masks.length) return [row];
    // A coastline supplement must preserve the shared vertices of distant
    // frontiers. Clipping a full multi-polygon drops collinear junctions.
    const cuts = masks.map((m) => m.parts);
    const parts = masks.every(({ f }) => f.properties.islandSupplement)
      ? original.flatMap((part) => {
          if (!cuts.some((cut) => clipping.intersection(part, cut).length))
            return [part];
          const points = part.flat();
          return wind(clipping.difference(part, ...cuts)).map((poly) =>
            poly.map((ring) => splitEdges(ring, points)),
          );
        })
      : wind(clipping.difference(original, ...cuts));
    if (!parts.length) return [];
    // Let the overlay alone stroke the cut, preserving its exact dash phase,
    // confidence and review colour. Keep partial inherited edges solid.
    const inherited = original.flat();
    // Same-polity fragments need both copies for exteriorBorders to
    // identify and hide their internal boundaries.
    const samePolity = masks.every(
      ({ f }) =>
        (f.properties.relabel || f.properties.islandSupplement) &&
        f.properties.wikidata &&
        f.properties.wikidata === row.properties.wikidata,
    );
    const baseSegments =
      row.properties.group || samePolity
        ? undefined
        : outline(parts, (a, b) => !covers(inherited, a, b)).supportedSegments;
    return [
      {
        ...row,
        id: JSON.stringify([
          row.id,
          ...masks.map((m) => m.f.properties.overlayId),
        ]),
        geometry: asArea(parts),
        properties: {
          ...row.properties,
          baseSegments,
          ...(samePolity && masks.some(({ f }) => f.properties.landContour)
            ? { coastParents: inherited }
            : {}),
          overlaps: notes.get(row),
        },
      },
    ];
  });
  return clipped.map((f) =>
    f.properties.source === "overlay" && notes.has(f)
      ? { ...f, properties: { ...f.properties, overlaps: notes.get(f) } }
      : f,
  );
}

// Pinned source indices [trim, retain]. The overlap lies entirely inside
// the retained raw polygon. Recheck scripts/remaining on any data change.
const borders = new Map<number, number>(
  (slivers as number[][]).map(([trim, retain]) => [trim, retain]),
);

export function restoreBorders(
  rows: PolityFeature[],
  pairs: ReadonlyMap<number, number> = borders,
) {
  let result = rows;
  for (const [i, f] of rows.entries()) {
    const row = f.properties.row;
    if (
      row === undefined ||
      f.id !== undefined ||
      f.properties.source !== "cliopatria"
    )
      continue;
    const keep = pairs.get(row);
    if (keep === undefined) continue;
    const other = rows.find(
      (g) =>
        g.properties.row === keep &&
        g.properties.source === "cliopatria" &&
        g.id === undefined,
    );
    if (!other) continue;
    const parts = wind(
      clipping.difference(partsOf(f.geometry), partsOf(other.geometry)),
    );
    if (!parts.length) continue;
    if (result === rows) result = rows.slice();
    result[i] = { ...f, id: `border:${row}:${keep}`, geometry: asArea(parts) };
  }
  return result;
}

export function displayVersions(
  overlays: OverlayFeature[],
  year: number,
  theories: TheoryIds,
) {
  const query = import.meta.env?.DEV
    ? new URLSearchParams(globalThis.location?.search)
    : undefined;
  return [
    ...activeOverlays(overlays, year, theories).map((f) =>
      recipeVersion(f.properties, year),
    ),
    ...[ryukyuRule(year, query?.has("ryukyuPreview"))].flatMap((r) =>
      r ? [r.id] : [],
    ),
    ...contactVersions(year, query?.has("southPreview")),
    ...pocketVersions(year),
    ...peninsulaVersions(year),
    ...islandGroupVersions(year),
    ...heldVersions(year),
    ...coastDetourVersions(year),
    ...fittedVersions(year),
    ...fragmentVersions(year),
    ...islandVersions(
      year,
      query?.has("romanPreview") || query?.has("easternPreview"),
    ),
  ];
}

const hasTheory = (ids: TheoryIds) =>
  typeof ids === "string" || Boolean(ids?.size);
export function mergeDisplayYear(...args: Parameters<typeof mergeFills>) {
  const rows = markIslandGroups(
    markOuterIslands(
      divideRyukyu(
        mergeYear(...args),
        args[2],
        import.meta.env?.DEV &&
          new URLSearchParams(globalThis.location?.search).has("ryukyuPreview"),
      ),
      args[2],
      import.meta.env?.DEV &&
        new URLSearchParams(globalThis.location?.search).has("easternPreview"),
    ),
    args[2],
  );
  // The detours were measured without a theory on show.
  return hasTheory(args[3]) ? rows : markCoastDetours(rows, args[2]);
}

export function mergeYear(
  base: Parameters<typeof mergeFills>[0],
  ...rest: Parameters<typeof mergeFills> extends [unknown, ...infer R]
    ? R
    : never
) {
  return mergeWithPockets(undefined, applyFragments(base, rest[1]), ...rest);
}
export function mergeWithPockets(
  draft: boolean | undefined,
  ...args: Parameters<typeof mergeFills>
) {
  const original = restoreBorders(mergeFills(...args));
  return markEasternIslands(
    markRomanIslands(
      markPockets(
        markDisplayCuts(
          original,
          args[2],
          import.meta.env?.DEV &&
            new URLSearchParams(globalThis.location?.search).has(
              "southPreview",
            ),
        ),
        original,
        args[2],
        draft,
      ),
      args[2],
      import.meta.env?.DEV &&
        new URLSearchParams(globalThis.location?.search).has("romanPreview"),
    ),
    args[2],
    import.meta.env?.DEV &&
      new URLSearchParams(globalThis.location?.search).has("easternPreview"),
  );
}

export function mergeFills(
  base: PolityFeature[],
  overlays: OverlayFeature[],
  year: number,
  theories: TheoryIds,
): PolityFeature[] {
  const active = activeOverlays(overlays, year, theories);
  const rows = normalizeBase(base);
  if (!active.length) return visibleGroups(rows, rows, "");
  const hidden = new Set(
    active.flatMap((f) =>
      f.properties.clipOnly || f.properties.relabel
        ? []
        : f.properties.replaces,
    ),
  );
  let result = rows.filter(
    ({ properties: p }) => !hidden.has(p.id) && !hidden.has(p.wikidata),
  );
  for (const { geometry, properties: p } of active) {
    if ((!p.clipOnly && !p.relabel) || !geometry) continue;
    result = result.flatMap((row) =>
      (row.properties.source === "cliopatria" || row.properties.clipOnly) &&
      (p.replaces.includes(row.properties.id) ||
        p.replaces.includes(row.properties.wikidata))
        ? p.relabel
          ? relabel(row, geometry, p, year)
          : subtractMask(row, geometry, p)
        : [row],
    );
  }
  for (const { geometry, properties: p } of active) {
    if (p.clipOnly || p.relabel) continue;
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
        ...overlayProperties(p, span),
        lineage: rows.flatMap(({ properties: b }) =>
          b.row !== undefined &&
          (p.replaces.includes(b.id) || p.replaces.includes(b.wikidata))
            ? [b.row]
            : [],
        ),
        // Provenance indices refer to the original ring, before D3 winding.
        supportedSegments:
          p.confidence !== 1 && p.unsupportedSegments.length
            ? p.segments
                .filter((s) => !s.unsupported)
                .map(({ start, end }) =>
                  geometry.coordinates[0].slice(start, end + 1),
                )
            : undefined,
      },
    });
  }
  return preferOverlays(
    visibleGroups(
      rows,
      result,
      JSON.stringify(active.map((f) => recipeVersion(f.properties, year))),
    ),
  );
}
