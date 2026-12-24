import console from "node:console";
import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { get, docs, root } from "./regional-views.ts";
import { detailedLand } from "../build-land.ts";
import { bounds } from "../remaining/measure.ts";
const dir = root + "pre-japan/2-east-asia/";
const summary = get(docs + "pre-japan/2-east-asia.json");
const states = get(dir + "states.json", summary.ledger);
const { windows } = get(dir + "catalog.json", summary.catalog);
const data = summary.observations.map(({ digest }, i) =>
  get(dir + i + ".json", digest),
);
const land = (await detailedLand()).features.flatMap(({ geometry: g }) =>
  g.type === "Polygon" ? [g.coordinates] : g.coordinates,
);
assert.equal(states.length, 105);
const entries = [];
for (const [j, [key]] of windows.entries()) {
  if (key.includes(",")) continue;
  const empty = [];
  for (const { v, observation } of states) {
    const r = data[observation].results[j];
    if (r.filled === 0) {
      assert.equal(r.unfilled, r.land);
      empty.push(v);
    }
  }
  entries.push([
    Number(key),
    data[0].results[j].land,
    ...bounds([land[Number(key)]]),
    empty.length,
    empty.join("|"),
  ]);
}
entries.sort((a, b) => b[1] - a[1]);
console.log(
  entries.length,
  entries.filter((r) => r[6] === 105).length,
  entries.filter((r) => r[6] > 0).length,
  entries.find((r) => r[0] === 6732).slice(0, 7),
);
writeFileSync(
  docs + "pre-japan/whole-windows.csv",
  "component,km2,west,south,east,north,emptyCount,emptyViews\n" +
    entries.map((r) => r.join(",")).join("\n") +
    "\n",
);
