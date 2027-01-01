import { readFile } from "node:fs/promises";
import type { Feature, MultiPolygon, Polygon } from "geojson";
import { fetchSource } from "../fetch-source.ts";

const commit = "ca96624a56bd078437bca8184e78163e5039ad19",
  filename = "ne_10m_admin_0_countries.geojson";
// The countries of today from Natural Earth, on the same shore as the land.
export async function presentCountries(): Promise<
  Feature<Polygon | MultiPolygon, { ADM0_A3: string; WIKIDATAID: string }>[]
> {
  const path = await fetchSource({
    commit,
    filename,
    directory: "data-raw/naturalearth/countries",
    url: `https://raw.githubusercontent.com/nvkelso/natural-earth-vector/${commit}/geojson/${filename}`,
    sha256: "239eec57ac17f100a11e2536cffc56752c318b50ae765b0918ff7aab4ce8f255",
  });
  return JSON.parse(await readFile(path, "utf8")).features;
}
