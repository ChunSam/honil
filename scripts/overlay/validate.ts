import type clipping from "polygon-clipping";
import type { PolityFeature } from "../../src/data/loader";
import { relabelFootprint } from "../../src/data/merge.ts";
import { geoArea, geoContains } from "d3-geo";
import { z } from "zod";
import type { Feature, Polygon } from "geojson";
import { SLIDER_MIN_YEAR, SLIDER_MAX_YEAR } from "../../src/data/epochs.ts";
import { assemble, type Layers, type Point } from "./assemble.ts";
import { areasOverlap, overlaps, ringError } from "./geometry.ts";

const text = z.string().regex(/\S/);
const url = z.url({ protocol: /^https?$/ }).regex(/^https?:\/\/[^/\s]/i);
const qid = z.string().regex(/^Q[1-9]\d*$/);
const year = z.int().min(SLIDER_MIN_YEAR).max(SLIDER_MAX_YEAR);
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const sentences = new Intl.Segmenter("ko", { granularity: "sentence" });
export const theoryRegistry = z
  .array(
    z.strictObject({
      id: slug,
      group: slug,
      group_name_ko: text,
      name_ko: text,
      description_ko: text.refine((value) => {
        const count = [...sentences.segment(value.trim())].length;
        return count >= 2 && count <= 3;
      }, "Expected 2–3 sentences"),
      default: z.boolean(),
      requiresOverlay: z.literal(true).optional(),
      from: year,
      to: year,
      sources: z.array(z.strictObject({ title: text, url })).min(1),
    }),
  )
  .min(1)
  .superRefine((rows, ctx) => {
    const ids = new Set<string>();
    const groups = new Map<string, { name: string; defaults: number }>();
    for (const [i, row] of rows.entries()) {
      const error = (key: string, message: string) =>
        ctx.addIssue({ code: "custom", path: [i, key], message });
      if (ids.has(row.id)) error("id", "Duplicate theory " + row.id);
      ids.add(row.id);
      if (row.from > row.to) error("from", "from must be <= to");
      const group = groups.get(row.group) ?? {
        name: row.group_name_ko,
        defaults: 0,
      };
      if (group.name !== row.group_name_ko)
        error("group_name_ko", "Inconsistent group name for " + row.group);
      if (row.default) group.defaults++;
      groups.set(row.group, group);
    }
    for (const [key, group] of groups)
      if (group.defaults !== 1)
        ctx.addIssue({
          code: "custom",
          message: key + " needs exactly one default",
        });
  });
const place = z.object({
  kind: z.literal("place"),
  name_ko: text,
  wikidata: qid,
  source: url,
});
const anchors = z
  .array(
    z.discriminatedUnion("kind", [
      z.object({
        kind: z.literal("island"),
        layer: z.literal("land").optional(),
        name_ko: text,
        source: url,
        index: z.int().nonnegative(),
        sha256: z.string().regex(/^[a-f0-9]{64}$/),
      }),
      place.extend({ includeIsland: z.literal(true).optional() }),
      z.object({
        kind: z.literal("river"),
        name_ko: text,
        name_en: text,
        ne_id: z.union([text, z.number()]).optional(),
        source: url,
      }),
      z.object({
        kind: z.literal("coast"),
        name_ko: text.optional(),
        source: url.optional(),
      }),
      z.object({
        kind: z.literal("gap"),
        note: text,
        inside: z.array(place).min(1).optional(),
      }),
    ]),
  )
  .min(2);
const period = z.object({
  from: year,
  to: year,
  theory: z.string().nullable(),
});
const properties = period.extend({
  polityFrom: z.int().optional(),
  polityTo: z.int().optional(),
  id: z.string().regex(/^[\w-]+$/),
  wikidata: z
    .string()
    .regex(/^Q\d+$/)
    .optional(),
  name_ko: text,
  name_en: text,
  note_ko: z.string(),
  replaces: z.array(qid),
  confidence: z.int().min(1).max(3),
  reviewed: z.boolean(),
  sources: z.array(z.object({ title: text, url, license: text })).min(1),
  anchors,
  clipOnly: z.literal(true).optional(),
  relabel: z.literal(true).optional(),
  wholePartsThrough: year.optional(),
  removeOnly: z.literal(false).optional(),
});
const removal = properties.extend({
  clipOnly: z.never().optional(),
  relabel: z.never().optional(),
  removeOnly: z.literal(true),
  theory: slug,
  replaces: z.array(qid).min(1),
  confidence: z.literal(1),
  note_ko: text,
  anchors: z.tuple([]),
  wikidata: z.never().optional(),
});
const recipe = z.object({
  type: z.literal("Feature"),
  geometry: z.null(),
  properties: z.discriminatedUnion("removeOnly", [properties, removal]),
});
type Properties = z.infer<typeof recipe>["properties"];
type Span = { polityFrom: number; polityTo: number };
export type Overlay = Feature<
  Polygon | null,
  Properties & {
    islands?: clipping.MultiPolygon;
    unsupportedSegments: Point[][];
  } & Pick<ReturnType<typeof assemble>, "segments" | "unsupportedShare">
>;
type Location = { file: string; id: string };
type Issue = Location & { level: "error" | "warning"; message: string };
type Row = Location & {
  properties?: Properties;
  anchors?: Properties["anchors"];
  period?: z.infer<typeof period>;
  replaces: string[];
};

export function parseRecipes(files: { file: string; text: string }[]) {
  const issues: Issue[] = [];
  const rows: Row[] = [];
  const seen = new Map<string, string>();
  for (const { file, text } of files) {
    let input;
    try {
      input = JSON.parse(text);
    } catch (error) {
      issues.push({ file, id: "-", level: "error", message: String(error) });
      continue;
    }
    const features =
      input?.type === "FeatureCollection" ? input.features : [input];
    if (!Array.isArray(features)) {
      issues.push({
        file,
        id: "-",
        level: "error",
        message: "Expected features array",
      });
      continue;
    }
    // Split one outline at the end of its comparison window. The continuation
    // inherits the same evidence and review state and goes through all checks.
    const periods = features.flatMap((feature) => {
      const p = feature?.properties;
      if (p?.theoryTo === undefined) return [feature];
      const { theoryTo, ...props } = p;
      if (
        !year.safeParse(theoryTo).success ||
        !p.theory ||
        p.removeOnly ||
        !(p.from <= theoryTo && theoryTo < p.to)
      ) {
        issues.push({
          file,
          id: p.id,
          level: "error",
          message: "Invalid theoryTo for polygon",
        });
        return [feature];
      }
      return [
        { ...feature, properties: { ...props, to: theoryTo } },
        {
          ...feature,
          properties: {
            ...props,
            id: p.id + "-from-" + (theoryTo + 1),
            from: theoryTo + 1,
            theory: null,
          },
        },
      ];
    });
    for (const [index, feature] of periods.entries()) {
      const p = feature?.properties;
      const id = typeof p?.id === "string" && p.id ? p.id : "#" + (index + 1);
      function error(message: string) {
        issues.push({ file, id, level: "error", message });
      }
      const result = recipe.safeParse(feature);
      if (
        p?.wholePartsThrough !== undefined &&
        (!p.relabel ||
          p.wholePartsThrough < p.from ||
          p.wholePartsThrough > p.to)
      )
        error("wholePartsThrough must fall within a relabel period");
      if (p?.relabel && (p.clipOnly || !p.replaces?.length))
        error("A relabel needs replaces and cannot be clipOnly");
      if (
        p?.clipOnly &&
        (p.wikidata !== undefined ||
          !p.theory ||
          !p.replaces?.length ||
          p.confidence !== 1 ||
          !p.note_ko?.trim?.())
      )
        error(
          "A clip needs a theory, targets, confidence 1, a note and no new polity",
        );
      for (const issue of result.error?.issues ?? [])
        error((issue.path.join(".") || "Feature") + ": " + issue.message);
      if (id === p?.id) {
        if (seen.has(id)) error("Duplicate id, first in " + seen.get(id));
        else seen.set(id, file);
      }
      if (Number.isInteger(p?.from) && Number.isInteger(p?.to) && p.from > p.to)
        error("from must be <= to");
      if (Number.isInteger(p?.polityFrom) && p.polityFrom > p.from)
        error("polityFrom must be <= from");
      if (Number.isInteger(p?.polityTo) && p.polityTo < p.to)
        error("polityTo must be >= to");
      if (
        p?.reviewed !== true &&
        typeof p?.confidence === "number" &&
        p.confidence > 2
      )
        error("Unreviewed confidence exceeds 2");
      // Keep independently checkable fields even if other metadata failed.
      const valid = result.data?.properties;
      rows.push({
        file,
        id,
        properties: valid,
        anchors: valid?.anchors ?? anchors.safeParse(p?.anchors).data,
        period: valid ?? period.safeParse(p).data,
        replaces: Array.isArray(p?.replaces)
          ? p.replaces.filter((v: unknown) => qid.safeParse(v).success)
          : [],
      });
    }
  }
  return { issues, rows };
}

export function validate(
  input: ReturnType<typeof parseRecipes>,
  places: Record<string, Point>,
  layers: Layers | Error,
  polities: ReadonlyMap<string, Span> | Error,
  placeErrors: ReadonlyMap<string, string> = new Map(),
  theories: readonly { id: string; from: number; to: number }[] = [],
) {
  const issues = [...input.issues];
  const features: Overlay[] = [];
  const previous: (Location & z.infer<typeof period> & { ring: Point[] })[] =
    [];
  for (const {
    file,
    id,
    properties,
    anchors,
    period,
    replaces,
  } of input.rows) {
    function error(message: string) {
      issues.push({ file, id, level: "error", message });
    }
    if (period && period.theory !== null) {
      const theory = theories.find((t) => t.id === period.theory);
      if (!theory) error("Unknown theory: " + period.theory);
      else if (period.from < theory.from || period.to > theory.to)
        error("Overlay outside theory years: " + period.theory);
    }
    if (polities instanceof Error) {
      if (replaces.length) error("Cannot verify replaces: " + polities.message);
    } else
      for (const key of replaces)
        if (!polities.has(key))
          error("Unknown Cliopatria POLITY in replaces: " + key);
    if (properties?.removeOnly) {
      features.push({
        type: "Feature",
        geometry: null,
        properties: {
          ...properties,
          segments: [],
          unsupportedSegments: [],
          unsupportedShare: 0,
        },
      });
      continue;
    }
    if (!anchors) continue;
    let missing = false;
    for (const a of anchors)
      if (a.kind === "place" && !places[a.wikidata]) {
        missing = true;
        error(placeErrors.get(a.wikidata) ?? "Missing place " + a.wikidata);
      }
    if (
      layers instanceof Error &&
      anchors.some((a) => a.kind === "river" || a.kind === "coast")
    ) {
      error("Natural Earth: " + layers.message);
      continue;
    }
    if (missing) continue;
    try {
      const { ring, segments, unsupportedShare } = assemble(
        anchors,
        places,
        layers instanceof Error ? { rivers: [], coasts: [] } : layers,
      );
      const islands: clipping.MultiPolygon = [];
      for (const a of anchors) {
        if (a.kind !== "place" || !a.includeIsland) continue;
        if (!properties?.relabel || replaces.length !== 1)
          throw new Error("An island supplement requires one relabel target");
        if (layers instanceof Error) throw layers;
        const island = assemble([a, { kind: "coast" }], places, layers).ring;
        const issue = ringError(island);
        if (issue) throw new Error(issue);
        islands.push([
          geoArea({ type: "Polygon", coordinates: [island] }) > 2 * Math.PI
            ? island.slice().reverse()
            : island,
        ]);
      }
      if (unsupportedShare > 0.5)
        issues.push({
          file,
          id,
          level: "warning",
          message: `unsupportedShare ${(unsupportedShare * 100).toFixed(2)}% exceeds 50%`,
        });
      const problem = ringError(ring);
      if (problem) {
        error(problem);
        continue;
      }
      // Interior witnesses constrain which side of an uncertain join is
      // included. Putting a fortress on the line makes containment unstable.
      for (const anchor of anchors) {
        if (anchor.kind !== "gap" || !anchor.inside) continue;
        const region: Polygon = { type: "Polygon", coordinates: [ring] };
        if (geoArea(region) > 2 * Math.PI)
          region.coordinates = [ring.slice().reverse()];
        for (const site of anchor.inside) {
          const point = places[site.wikidata];
          if (!point)
            error(
              placeErrors.get(site.wikidata) ??
                "Missing place " + site.wikidata,
            );
          else if (!geoContains(region, point))
            error("Expected interior place " + site.wikidata);
        }
      }
      if (!properties?.relabel && period && period.from <= period.to) {
        for (const other of previous) {
          if (
            period.theory === other.theory &&
            period.from <= other.to &&
            other.from <= period.to &&
            overlaps(ring, other.ring)
          )
            error(`Polygon overlaps ${other.file} [${other.id}]`);
        }
        previous.push({ ...period, file, id, ring });
      }
      if (properties)
        features.push({
          type: "Feature",
          geometry: { type: "Polygon", coordinates: [ring] },
          properties: {
            ...properties,
            ...(islands.length ? { islands } : {}),
            ...(properties.wikidata && !(polities instanceof Error)
              ? polities.get(properties.wikidata)
              : undefined),
            segments,
            unsupportedSegments: segments
              .filter((s) => s.unsupported)
              .map(({ start, end }) => ring.slice(start, end + 1)),
            unsupportedShare,
          },
        });
    } catch (e) {
      error(String(e));
    }
  }
  return { features, issues };
}

// Evaluate each mask independently against the original epoch. Sequential
// subtraction would conceal conflicts between recipes targeting the same row.
export function relabelConflicts(
  features: Overlay[],
  base: {
    geometry: PolityFeature["geometry"];
    properties: { id: string; wikidata: string };
  }[],
  year?: number,
) {
  const footprints = features.map(({ properties: p, geometry }) => {
    if (!geometry) return [];
    if (!p.relabel) return [geometry.coordinates as clipping.Polygon];
    return base.flatMap((row) =>
      p.replaces.includes(row.properties.id) ||
      p.replaces.includes(row.properties.wikidata)
        ? relabelFootprint(row.geometry, geometry, p, year ?? p.from)
        : [],
    );
  });
  const conflicts: string[] = [];
  for (const [i, { properties: p }] of features.entries()) {
    if (!p.relabel) continue;
    for (const island of p.islands ?? []) {
      if (
        base.some(({ geometry: g }) =>
          (g.type === "Polygon" ? [g.coordinates] : g.coordinates).some(
            (part) => areasOverlap(island, part as clipping.Polygon),
          ),
        )
      )
        conflicts.push(p.id + " island overlaps base land");
    }
    for (const [j, { properties: q }] of features.entries()) {
      if (
        i === j ||
        (q.relabel && j < i) ||
        p.theory !== q.theory ||
        p.from > q.to ||
        q.from > p.to
      )
        continue;
      if (
        footprints[i].some((a) => footprints[j].some((b) => areasOverlap(a, b)))
      )
        conflicts.push(p.id + " overlaps " + q.id);
    }
  }
  return conflicts;
}
