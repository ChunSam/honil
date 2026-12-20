// List one overview and one changed place for each country whose outline the
// period fit or an island group changes.
// Usage: node scripts/boundaries/period-countries.ts START END
import { strict as assert } from "node:assert";
import { readFileSync, writeFileSync } from "node:fs";
import type { MultiPolygon } from "polygon-clipping";
import built from "../../src/data/island-groups.json" with { type: "json" };
import {
  setIslandGroups,
  type IslandGroups,
} from "../../src/data/island-groups.ts";
import { toPolities } from "../../src/data/loader.ts";
import { mergeDisplayYear, runtimeOverlays } from "../../src/data/merge.ts";
import { displayBorders } from "../../src/globe/border-display.ts";
import { fitsWholeCoast, isLand, shoreFit } from "../../src/globe/shore-fit.ts";
import { epochs } from "../remaining/fingerprint.ts";
import { area, bounds } from "../remaining/measure.ts";

const [from, to] = process.argv.slice(2, 4).map(Number);
assert(from <= to);
const read = (file: string) =>
  JSON.parse(readFileSync("public/data/" + file, "utf8"));
const atlas = read("base/coast.json");
const overlays = runtimeOverlays(
  read("overlay/east-asia.geojson").features,
  false,
);
type View = {
  id: string;
  name: string;
  year: number;
  whole: number[];
  place: number[];
  vertices: number;
};
const views = new Map<string, View>();
const names = new Set<string>();
for (const e of epochs().filter((e) => e.end >= from && e.start <= to)) {
  const year = Math.max(e.start, from);
  const draw = (groups: boolean) => {
    setIslandGroups(groups ? (built as IslandGroups) : undefined, true);
    return shoreFit(
      displayBorders(
        mergeDisplayYear(
          toPolities(read("base/" + e.file)),
          overlays,
          year,
          new Set(),
        ),
      ),
      (x, y) => isLand(atlas, x, y),
      groups && fitsWholeCoast(year),
    );
  };
  const parts = (rows: ReturnType<typeof draw>, id: string) =>
    rows
      .filter((f) => f.properties.id === id)
      .flatMap(({ geometry: g }) =>
        g.type === "Polygon" ? [g.coordinates] : g.coordinates,
      ) as MultiPolygon;
  const before = draw(false),
    after = draw(true);
  for (const { properties: p } of after) {
    names.add(p.id);
    const now = parts(after, p.id);
    const old = new Set(
      parts(before, p.id)
        .flat(2)
        .map((v) => v.join()),
    );
    const fresh = now.flat(2).filter((v) => !old.has(v.join()));
    // Show the state in which the country has the most new outline.
    if (!fresh.length || (views.get(p.id)?.vertices ?? 0) >= fresh.length)
      continue;
    const main = now.reduce((a, b) => (area([a]) > area([b]) ? a : b));
    const [w, s, x, n] = bounds([main]);
    const mid = fresh[Math.floor(fresh.length / 2)];
    const span = Math.max(
      (x - w) * Math.cos((((s + n) / 2) * Math.PI) / 180),
      n - s,
    );
    views.set(p.id, {
      id: p.id,
      name: p.name,
      year,
      whole: [
        (s + n) / 2,
        (w + x) / 2,
        Math.min(2.2, Math.max(0.12, span / 45)),
      ],
      place: [mid[1], mid[0], 0.08],
      vertices: fresh.length,
    });
  }
}
console.log(names.size, "countries,", views.size, "changed");
writeFileSync(
  `coverage/boundaries/countries-${from}-${to}.json`,
  JSON.stringify([...views.values()], null, 1) + "\n",
);
