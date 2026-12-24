import { toPolities } from "../src/data/loader.ts";
import type { Epoch } from "../src/data/epochs.ts";
import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";

import { detailedLand } from "./build-land.ts";
import type { Layers, Point } from "./overlay/assemble.ts";
import { loadLayers, loadPlaces } from "./overlay/sources.ts";
import {
  parseRecipes,
  theoryRegistry,
  validate,
  relabelConflicts,
} from "./overlay/validate.ts";

function asError(error: unknown) {
  return error instanceof Error ? error : new Error(String(error));
}

async function politySpans(raw: string) {
  const path = join(raw, "cliopatria/cliopatria.geojson");
  const data = JSON.parse(await readFile(path, "utf8"));
  const { selectPolities } = await import("./build-epochs.ts");
  const spans = new Map<string, { polityFrom: number; polityTo: number }>();
  for (const {
    properties: { wikidata, polityFrom, polityTo },
  } of selectPolities(data.features))
    if (wikidata) spans.set(wikidata, { polityFrom, polityTo });
  return spans;
}

export async function validateOverlay(
  root: string,
  layers?: Layers,
  review = false,
) {
  const theories = theoryRegistry.parse(
    JSON.parse(await readFile(join(root, "data-src/theories.json"), "utf8")),
  );
  const dir = join(root, "data-src/overlay");
  const raw = join(root, "data-raw");
  const names = await readdir(dir).catch((error: NodeJS.ErrnoException) => {
    if (error.code === "ENOENT") return [];
    throw error;
  });
  const files = [];
  const failures: string[] = [];
  for (const file of names.sort()) {
    if (!file.endsWith(".json")) continue;
    try {
      files.push({ file, text: await readFile(join(dir, file), "utf8") });
    } catch (error) {
      failures.push(`${file} [-] error: ${error}`);
    }
  }
  const input = parseRecipes(files);
  const polities = input.rows.some(
    (r) => r.replaces.length || r.properties?.wikidata,
  )
    ? await politySpans(raw).catch(asError)
    : new Map();
  const anchors = input.rows.flatMap((r) => r.anchors ?? []);
  const ids = anchors.flatMap((a) =>
    a.kind === "place"
      ? [a.wikidata]
      : a.kind === "gap"
        ? (a.inside?.map((site) => site.wikidata) ?? [])
        : [],
  );
  const { places, errors } = await loadPlaces(raw, ids).catch((error) => ({
    places: {},
    errors: new Map(ids.map((id) => [id, `Wikidata ${id}: ${error}`])),
  }));
  const needLayers =
    (review && anchors.length > 0) ||
    anchors.some(
      (a) =>
        a.kind === "river" ||
        a.kind === "coast" ||
        (a.kind === "place" && a.includeIsland),
    );
  const physical: Layers | Error =
    layers ??
    (needLayers
      ? await loadLayers(raw).catch(asError)
      : { rivers: [], coasts: [] });
  if (
    !layers &&
    !(physical instanceof Error) &&
    anchors.some((a) => a.kind === "island" && a.layer === "land")
  ) {
    const source = await detailedLand();
    physical.land = source.features.flatMap(({ geometry: g }) =>
      g.type === "Polygon" ? [g.coordinates] : g.coordinates,
    ) as Point[][][];
  }
  const { issues, features } = validate(
    input,
    places,
    physical,
    polities,
    errors,
    theories,
  );

  for (const { file, id, level, message } of issues) {
    const line = `${file} [${id}] ${level}: ${message}`;
    if (level === "warning") console.warn(line);
    else failures.push(line);
  }
  if (features.some((f) => f.properties.relabel)) {
    const readBase = async (file: string) =>
      JSON.parse(await readFile(join(root, "public/data/base", file), "utf8"));
    const epochs: (Epoch & { file: string })[] = await readBase("epochs.json");
    for (const epoch of epochs) {
      const active = features.filter(
        ({ properties: p }) => p.from <= epoch.end && p.to >= epoch.start,
      );
      if (!active.some((f) => f.properties.relabel)) continue;
      const rows = toPolities(await readBase(epoch.file));
      for (const problem of relabelConflicts(active, rows, epoch.start))
        failures.push(epoch.file + ": " + problem);
    }
  }
  if (failures.length) throw new Error(failures.join("\n"));
  if (physical instanceof Error) throw physical;
  return { theories, features, places, layers: physical };
}

if (import.meta.main) {
  try {
    const { features } = await validateOverlay(join(import.meta.dirname, ".."));
    console.log(`Validated ${features.length} overlay features`);
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  }
}
