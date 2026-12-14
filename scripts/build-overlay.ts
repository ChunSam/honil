import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { Feature, Polygon } from "geojson";
import { assemble, type Anchor, type Layers } from "./overlay/assemble.ts";
import { loadLayers, loadPlaces } from "./overlay/sources.ts";
import { writeReviews } from "./overlay/review.ts";

type Properties = {
  id: string;
  name_ko: string;
  name_en: string;
  from: number;
  to: number;
  replaces: string[];
  theory: string | null;
  confidence: number;
  sources: { title: string; url: string; license: string }[];
  anchors: Anchor[];
  reviewed: boolean;
  note_ko: string;
};
export type Overlay = Feature<
  Polygon,
  Properties &
    Pick<ReturnType<typeof assemble>, "segments" | "unsupportedShare">
>;

async function recipes(dir: string, production: boolean) {
  const files = await readdir(dir).catch((error: NodeJS.ErrnoException) => {
    if (error.code === "ENOENT") return [];
    throw error;
  });
  const rows: Properties[] = [];
  for (const file of files.sort()) {
    if (!file.endsWith(".json")) continue;
    const input = JSON.parse(await readFile(join(dir, file), "utf8"));
    const features: Feature<null, Properties>[] =
      input.type === "FeatureCollection" ? input.features : [input];
    for (const { type, geometry, properties: p } of features) {
      if (production && p.reviewed !== true) continue;
      if (type !== "Feature" || geometry !== null)
        throw new Error(file + ": expected Feature with null geometry");
      if (!/^[\w-]+$/.test(p.id) || rows.some((row) => row.id === p.id))
        throw new Error("Unsafe or duplicate overlay ID: " + p.id);
      if (p.reviewed !== true && p.confidence > 2)
        throw new Error(p.id + ": unreviewed confidence exceeds 2");
      rows.push(p);
    }
  }
  return rows;
}

export async function buildOverlay(
  root: string,
  production: boolean,
  layers?: Layers,
  review = false,
) {
  const rows = await recipes(join(root, "data-src/overlay"), production);
  const raw = join(root, "data-raw");
  const ids = rows.flatMap((p) =>
    p.anchors.flatMap((a) => (a.kind === "place" ? [a.wikidata] : [])),
  );
  const places = await loadPlaces(raw, ids);
  const features: Overlay[] = [];
  if (rows.length) {
    layers ??= await loadLayers(raw);
    for (const p of rows) {
      try {
        const { ring, segments, unsupportedShare } = assemble(
          p.anchors,
          places,
          layers,
        );
        features.push({
          type: "Feature",
          geometry: { type: "Polygon", coordinates: [ring] },
          properties: { ...p, segments, unsupportedShare },
        });
        console.log(
          `${p.id}: ${(unsupportedShare * 100).toFixed(2)}% unsupported`,
        );
      } catch (error) {
        throw new Error(p.id + ": " + error, { cause: error });
      }
    }
    if (review) await writeReviews(root, features, layers, places);
  }
  if (review) return;
  const out = join(root, "public/data/overlay");
  await mkdir(out, { recursive: true });
  await writeFile(
    join(out, "east-asia.geojson"),
    JSON.stringify({ type: "FeatureCollection", features }),
  );
}

if (import.meta.main) {
  const review = process.argv.includes("--review");
  const production =
    !review &&
    (process.env.NODE_ENV === "production" ||
      process.argv.includes("--production"));
  await buildOverlay(
    join(import.meta.dirname, ".."),
    production,
    undefined,
    review,
  );
}
