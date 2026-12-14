import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { Feature, FeatureCollection, Point } from "geojson";
import mapshaper from "mapshaper";
import type { SeaLabel } from "../src/data/loader.ts";
import { fetchSource } from "./fetch-source.ts";

type Curated = Record<string, Pick<SeaLabel, "ko" | "rank">>;

export async function seaLabels(
  features: Feature[],
  curated: Curated,
): Promise<SeaLabel[]> {
  const selected = features.filter((f) =>
    Object.hasOwn(curated, f.properties?.name),
  );
  const matched = new Set(selected.map((f) => f.properties?.name));
  for (const [name, { ko, rank }] of Object.entries(curated)) {
    if (!matched.has(name)) throw new Error(`Missing marine feature: ${name}`);
    if (!/^[가-힣]+$/.test(ko) || ![1, 2, 3].includes(rank))
      throw new Error(`Invalid Korean label: ${name}`);
  }
  // Interior points avoid holes and concavities that can put a centroid on land.
  const result = await mapshaper.applyCommands(
    "-i seas.geojson -points inner -o points.geojson format=geojson",
    { "seas.geojson": { type: "FeatureCollection", features: selected } },
  );
  const points: FeatureCollection<Point, { name: string; ne_id: number }> =
    JSON.parse(result["points.geojson"]);
  if (points.features.length !== selected.length)
    throw new Error("Missing marine label points");
  return points.features.map(({ geometry, properties: { name, ne_id } }) => {
    const [lng, lat] = geometry.coordinates;
    const { ko, rank } = curated[name];
    return { key: String(ne_id), ko, lat, lng, rank };
  });
}

if (import.meta.main) {
  const commit = "ca96624a56bd078437bca8184e78163e5039ad19";
  const filename = "ne_50m_geography_marine_polys.geojson";
  const path = await fetchSource({
    commit,
    filename,
    directory: join(import.meta.dirname, "../data-raw/naturalearth/marine"),
    url: `https://raw.githubusercontent.com/nvkelso/natural-earth-vector/${commit}/geojson/${filename}`,
    sha256: "6fe58083e0cc5c7fad9e396970e28a8580bbd8770cfa4d1d7b5a34423e912f97",
  });
  const marine: FeatureCollection = JSON.parse(await readFile(path, "utf8"));
  const curated = JSON.parse(
    await readFile(
      new URL("../data-src/seas-ko.json", import.meta.url),
      "utf8",
    ),
  );
  const labels = await seaLabels(marine.features, curated);
  const output = join(import.meta.dirname, "../public/data/base");
  await mkdir(output, { recursive: true });
  await writeFile(join(output, "seas.json"), JSON.stringify(labels));
  console.log(`seas.json: ${labels.length} labels`);
}
