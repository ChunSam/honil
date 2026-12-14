import { z } from "zod";
import type { Feature, Polygon } from "geojson";
import { SLIDER_MIN_YEAR, SLIDER_MAX_YEAR } from "../../src/data/epochs.ts";
import { assemble, type Layers, type Point } from "./assemble.ts";
import { overlaps, ringError } from "./geometry.ts";

const text = z.string().regex(/\S/);
const url = z.url({ protocol: /^https?$/ }).regex(/^https?:\/\/[^/\s]/i);
const qid = z.string().regex(/^Q[1-9]\d*$/);
const year = z.int().min(SLIDER_MIN_YEAR).max(SLIDER_MAX_YEAR);
const anchors = z
  .array(
    z.discriminatedUnion("kind", [
      z.object({
        kind: z.literal("place"),
        name_ko: text,
        wikidata: qid,
        source: url,
      }),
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
      z.object({ kind: z.literal("gap"), note: text }),
    ]),
  )
  .min(3);
const period = z.object({
  from: year,
  to: year,
  // TODO(Phase 4): check string IDs against the theory registry.
  theory: z.string().nullable(),
});
const properties = period.extend({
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
});
const recipe = z.object({
  type: z.literal("Feature"),
  geometry: z.null(),
  properties,
});
type Properties = z.infer<typeof properties>;
type Span = { polityFrom: number; polityTo: number };
export type Overlay = Feature<
  Polygon,
  Properties &
    Partial<Span> & { unsupportedSegments: Point[][] } & Pick<
      ReturnType<typeof assemble>,
      "segments" | "unsupportedShare"
    >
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
    for (const [index, feature] of features.entries()) {
      const p = feature?.properties;
      const id = typeof p?.id === "string" && p.id ? p.id : "#" + (index + 1);
      function error(message: string) {
        issues.push({ file, id, level: "error", message });
      }
      const result = recipe.safeParse(feature);
      for (const issue of result.error?.issues ?? [])
        error((issue.path.join(".") || "Feature") + ": " + issue.message);
      if (id === p?.id) {
        if (seen.has(id)) error("Duplicate id, first in " + seen.get(id));
        else seen.set(id, file);
      }
      if (Number.isInteger(p?.from) && Number.isInteger(p?.to) && p.from > p.to)
        error("from must be <= to");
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
    if (polities instanceof Error) {
      if (replaces.length) error("Cannot verify replaces: " + polities.message);
    } else
      for (const key of replaces)
        if (!polities.has(key))
          error("Unknown Cliopatria POLITY in replaces: " + key);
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
      if (period && period.from <= period.to) {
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
