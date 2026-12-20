// List one overview and one changed place for each country whose outline the
// period fit or an island group changes.
// Usage: node scripts/boundaries/period-countries.ts START END
import { strict as assert } from "node:assert";
import { writeFileSync } from "node:fs";
import type { MultiPolygon } from "polygon-clipping";
import type { PolityFeature } from "../../src/data/loader.ts";
import { displayStates, draw, useStep } from "./states.ts";
import { area, bounds } from "../remaining/measure.ts";

const [from, to] = process.argv.slice(2, 4).map(Number);
assert(from <= to);
useStep("detours");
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
for (const e of displayStates(from, to)) {
  const year = e.start;
  const parts = (rows: PolityFeature[], id: string) =>
    rows
      .filter((f) => f.properties.id === id)
      .flatMap(({ geometry: g }) =>
        g.type === "Polygon" ? [g.coordinates] : g.coordinates,
      ) as MultiPolygon;
  const before = draw(e, "before"),
    after = draw(e, "detours");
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
