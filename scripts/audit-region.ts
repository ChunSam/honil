import { bboxPolygon } from "@turf/bbox-polygon";
import { booleanIntersects } from "@turf/boolean-intersects";
import type { Polygon, MultiPolygon } from "geojson";
import { readFileSync } from "node:fs";
import { findEpoch } from "../src/data/epochs.ts";
import { toPolities } from "../src/data/loader.ts";
import { displayName } from "../src/data/names.ts";

export function intersectsRegion(
  geometry: Polygon | MultiPolygon,
  bounds: [number, number, number, number],
) {
  return booleanIntersects(geometry, bboxPolygon(bounds));
}

function read(file: string) {
  return JSON.parse(readFileSync("public/data/" + file, "utf8"));
}

if (import.meta.main) {
  const epochs: { start: number; end: number; file: string }[] =
    read("base/epochs.json");
  const names = read("names/ko.json");
  for (const year of process.argv.slice(2).map(Number)) {
    const epoch = findEpoch(epochs, year);
    if (!epoch) throw new Error("Missing epoch for " + year);
    console.log(
      `### ${year}\n\n| Display | Cliopatria | Wikidata | Row | Polity |\n|---|---|---|---|---|`,
    );
    for (const { geometry, properties: p } of toPolities(
      read("base/" + epoch.file),
    )) {
      if (intersectsRegion(geometry, [115, 33, 135, 48]))
        console.log(
          `| ${displayName(p.id, p.name, names)} | ${p.name} | ${p.wikidata || "—"} | ${p.from}..${p.to} | ${p.polityFrom}..${p.polityTo} |`,
        );
    }
    console.log();
  }
}
