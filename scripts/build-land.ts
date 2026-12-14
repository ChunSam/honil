import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { FeatureCollection } from "geojson";
import mapshaper from "mapshaper";
import { fetchSource } from "./fetch-source.ts";

const commit = "ca96624a56bd078437bca8184e78163e5039ad19";
const filename = "ne_110m_land.geojson";

export async function landTopology(land: FeatureCollection) {
  const result = await mapshaper.applyCommands(
    "-i land.geojson -o format=topojson quantization=100000 drop-table",
    { "land.geojson": land },
  );
  return JSON.parse(result["land.json"]);
}

if (import.meta.main) {
  const path = await fetchSource({
    commit,
    filename,
    directory: join(import.meta.dirname, "../data-raw/naturalearth"),
    url: `https://raw.githubusercontent.com/nvkelso/natural-earth-vector/${commit}/geojson/${filename}`,
    sha256: "9e0729ee253ca7d7a5c4ae9395fb1902264c5377c52e224d13dd85010e2835d9",
  });
  const land = await landTopology(JSON.parse(await readFile(path, "utf8")));
  const output = join(import.meta.dirname, "../public/data/base");
  await mkdir(output, { recursive: true });
  const json = JSON.stringify(land);
  await writeFile(join(output, "land.topojson"), json);
  console.log(`land.topojson: ${Buffer.byteLength(json)} bytes`);
}
