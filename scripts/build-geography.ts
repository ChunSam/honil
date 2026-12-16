import { detailedLand, landSource } from "./build-land.ts";
import { coastalTiles, outlets, connectOutlet } from "./coastal-tiles.ts";
import type { MultiPolygon } from "polygon-clipping";
import dates from "../data-src/geography-dates.json" with { type: "json" };
import { writeFile, mkdir } from "node:fs/promises";
import { join } from "node:path";
import simplify from "simplify-js";
import cities from "../data-src/cities.json" with { type: "json" };
import recipes from "../data-src/rivers.json" with { type: "json" };
import type { River } from "../src/data/geography.ts";
import { loadRiverRows, riverSource as source } from "./overlay/sources.ts";

type Row = {
  properties: { name_en: string; rivernum: number };
  geometry: { type: string; coordinates: number[][] | number[][][] };
};
function checkPoint([x, y]: number[]) {
  if (
    !Number.isFinite(x) ||
    !Number.isFinite(y) ||
    Math.abs(x) > 180 ||
    Math.abs(y) > 90
  )
    throw Error("Invalid point");
}
export function buildRivers(rows: Row[], list: typeof recipes): River[] {
  const used = new Set<number>();
  const ids = new Set(cities.map((c) => c.id));
  return list.map((recipe) => {
    if (
      !recipe.id ||
      ids.has(recipe.id) ||
      !recipe.ko ||
      !recipe.region ||
      !recipe.segments.length ||
      ![1, 2].includes(recipe.rank)
    )
      throw Error("Invalid river " + recipe.id);
    ids.add(recipe.id);
    const selected: {
      row: number;
      num: number;
      name: string;
      reach?: { part: number; from: number; to: number };
    }[] = [
      ...recipe.segments.map(([row, num]) => ({
        row,
        num,
        name: recipe.aliases[0],
      })),
      ...(recipe.branches ?? []),
    ];
    const lines = selected.flatMap(({ row: index, num, name, reach }) => {
      const row = rows[index];
      if (
        !row ||
        used.has(index) ||
        row.properties.name_en !== name ||
        row.properties.rivernum !== num
      )
        throw Error("Invalid river row " + index);
      used.add(index);
      const g = row.geometry;
      if (g.type !== "LineString" && g.type !== "MultiLineString")
        throw Error("Invalid river geometry");
      const parts = (
        g.type === "LineString" ? [g.coordinates] : g.coordinates
      ) as number[][][];
      if (!parts.length) throw Error("Missing segments");
      for (const part of parts) {
        if (part.length < 2) throw Error("Short segment");
        part.forEach(checkPoint);
      }
      if (reach) {
        const { part, from, to } = reach;
        const path = parts[part];
        if (
          !path ||
          ![part, from, to].every(Number.isInteger) ||
          from === to ||
          Math.min(from, to) < 0 ||
          Math.max(from, to) >= path.length
        )
          throw Error("Invalid shared reach " + index);
        const points = path.slice(Math.min(from, to), Math.max(from, to) + 1);
        return [from < to ? points : points.reverse()];
      }
      return parts;
    });
    const longest = lines.reduce((a, b) => (a.length >= b.length ? a : b));
    const [lng, lat] = longest[Math.floor(longest.length / 2)];
    const simple = lines.map((line) =>
      simplify(
        line.map(([x, y]) => ({ x, y })),
        0.003,
        true,
      ).map(({ x, y }) => [x, y]),
    );
    return { ...recipe, source, lng, lat, lines, simple };
  });
}
export function checkPlaces(rows: typeof cities) {
  const seen = new Set<string>();
  for (const row of rows) {
    checkPoint([row.lng, row.lat]);
    if (
      !row.id ||
      seen.has(row.id) ||
      !row.ko ||
      !row.note ||
      !row.region ||
      ![1, 2].includes(row.rank) ||
      new URL(row.source).protocol !== "https:"
    )
      throw Error("Invalid place " + row.id);
    seen.add(row.id);
  }
}
export function checkDates(records: typeof dates) {
  for (const r of [...records.roles, ...records.names]) {
    if (
      !cities.some((c) => c.id === r.place) ||
      !r.note ||
      !Number.isInteger(r.from) ||
      !Number.isInteger(r.to) ||
      !r.from ||
      !r.to ||
      r.to < r.from ||
      new URL(r.source).protocol !== "https:"
    )
      throw Error("Invalid period " + r.place);
  }
  for (const role of records.roles) {
    if (role.polity !== "Q28428" || !role.role)
      throw Error("Unknown capital role");
  }
  records.names.forEach((name, i) => {
    if (
      !name.ko ||
      records.names
        .slice(i + 1)
        .some(
          (other) =>
            other.place === name.place &&
            other.from <= name.to &&
            other.to >= name.from,
        )
    )
      throw Error("Ambiguous name " + name.place);
  });
}
if (import.meta.main) {
  const raw = join(import.meta.dirname, "../data-raw");
  const features = await loadRiverRows(raw);
  const rivers = buildRivers(features, recipes);
  const land = (await detailedLand()).features.flatMap(({ geometry: g }) =>
    g.type === "Polygon" ? [g.coordinates] : g.coordinates,
  ) as MultiPolygon;
  for (const river of rivers) {
    const spec = outlets[river.id];
    if (!spec) continue;
    const tiles = coastalTiles(land, spec.bounds);
    const links = spec.ends.flatMap(([index, end, maxKm]) =>
      connectOutlet(tiles.water, river.lines[index], end, maxKm),
    );
    river.estuary = { links, source: landSource };
  }
  checkPlaces(cities);
  checkDates(dates);
  const dir = join(import.meta.dirname, "../public/data");
  await mkdir(dir, { recursive: true });
  if (!process.argv.includes("--validate"))
    await writeFile(
      join(dir, "geography.json"),
      JSON.stringify({ rivers, cities, dates }),
    );
  console.log("Validated rivers", rivers.length);
}
