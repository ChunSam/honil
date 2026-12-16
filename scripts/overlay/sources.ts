import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { resolveEntity, snapshot, type Entity } from "../fetch-ko-names.ts";
import { fetchSource } from "../fetch-source.ts";
import type { Layers, Point } from "./assemble.ts";

export function placePoint(id: string, entity?: Entity): Point {
  const points = new Map<string, Point>();
  for (const claim of entity?.claims?.P625 ?? []) {
    const value = claim.mainsnak.datavalue?.value;
    if (!value) continue;
    const { longitude, latitude, globe } = value;
    if (
      !Number.isFinite(longitude) ||
      !Number.isFinite(latitude) ||
      (globe && !globe.endsWith("/Q2"))
    )
      throw new Error(id + " invalid Earth P625");
    const point: Point = [longitude, latitude];
    points.set(JSON.stringify(point), point);
  }
  if (points.size !== 1)
    throw new Error(
      `${id} P625: ${[...points.keys()].join(", ") || "missing"}`,
    );
  return [...points.values()][0];
}

export async function loadPlaces(raw: string, ids: string[]) {
  const places: Record<string, Point> = {};
  const errors = new Map<string, string>();
  if (!ids.length) return { places, errors };
  for (const id of ids)
    if (!/^Q[1-9]\d*$/.test(id)) throw new Error("Invalid Wikidata ID " + id);
  const { batches } = await snapshot([...new Set(ids)].sort(), "places", raw);
  for (const { ids, response } of batches)
    for (const id of ids) {
      try {
        places[id] = placePoint(id, resolveEntity(id, response));
      } catch (error) {
        errors.set(id, String(error));
      }
    }
  return { places, errors };
}

type Physical = {
  geometry:
    | { type: "LineString"; coordinates: Point[] }
    | { type: "MultiLineString"; coordinates: Point[][] };
};
function lines({ geometry: g }: Physical) {
  return g.type === "LineString" ? [g.coordinates] : g.coordinates;
}
export function physicalLayers(
  rivers: (Physical & { properties: { name_en: string; ne_id?: number } })[],
  coasts: Physical[],
): Layers {
  return {
    rivers: rivers.map((f, i) => ({
      name_en: f.properties.name_en,
      ne_id: f.properties.ne_id ?? "row:" + i,
      lines: lines(f),
    })),
    coasts: coasts.flatMap(lines),
  };
}

const commit = "ca96624a56bd078437bca8184e78163e5039ad19";
const sourceUrl = (filename: string) =>
  `https://raw.githubusercontent.com/nvkelso/natural-earth-vector/${commit}/geojson/${filename}`;
export const riverSource = sourceUrl("ne_10m_rivers_lake_centerlines.geojson");
async function read(raw: string, name: string, sha256: string) {
  const filename = `ne_10m_${name}.geojson`;
  const path = await fetchSource({
    commit,
    filename,
    sha256,
    directory: join(raw, "naturalearth", name),
    url: sourceUrl(filename),
  });
  return JSON.parse(await readFile(path, "utf8")).features;
}
export function loadRiverRows(raw: string) {
  return read(
    raw,
    "rivers_lake_centerlines",
    "bb854a900ecbd3b408df46d5e16e3e0f974ba55993f9d8b5c26e855273c0905a",
  );
}
export const coastSource = sourceUrl("ne_10m_coastline.geojson");
export function loadCoastRows(raw: string): Promise<Physical[]> {
  return read(
    raw,
    "coastline",
    "6f75ae0e0de157b14946e2255eb1f5486d9a13819032e26d4610852d296788f6",
  );
}
export async function loadLayers(raw: string) {
  return physicalLayers(await loadRiverRows(raw), await loadCoastRows(raw));
}
