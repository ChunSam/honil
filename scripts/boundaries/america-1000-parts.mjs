import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import console from "node:console";
import { toPolities } from "../../src/data/loader.ts";
import { displayBorders } from "../../src/globe/border-display.ts";
import { shoreFit, isLand } from "../../src/globe/shore-fit.ts";
import { auditBudget } from "./budget.ts";
const get = (path) => JSON.parse(readFileSync(path));
const atlas = get("public/data/base/coast.json");
const pace = auditBudget();
const counts = {};
const inv = readFileSync("coverage/boundaries/inventory.jsonl", "utf8")
  .trim()
  .split("\n")
  .map(JSON.parse);
const base = "docs/review/boundaries/3-";
const suppressed = get(
  base + "north-america-caribbean-replay-islands.json",
).suppressed;
assert.equal(suppressed.length, 20);
assert.deepEqual(
  suppressed,
  get(base + "europe-islands.json").suppressed.filter((r) => r[2] === "Q62623"),
);
for (const { file, start } of inv.slice(293, 362)) {
  await pace();
  const raw = toPolities(get("public/data/base/" + file)).filter(
    (f) => f.properties.id === "Q2379418",
  );
  for (const f of raw) {
    const { id } = f.properties;
    if (start < 1111) {
      assert.equal(
        f.geometry.type === "Polygon" ? 1 : f.geometry.coordinates.length,
        1,
      );
      counts.single = (counts.single ?? 0) + 1;
      continue;
    }
    const result = [
      f,
      ...shoreFit(displayBorders([f]), (x, y) => isLand(atlas, x, y)),
    ].map(({ geometry: g }) => {
      assert.equal(g.type, "MultiPolygon");
      assert.equal(g.coordinates.length, 2);
      const [a, b] = g.coordinates.map(
        (p) => new Set(p[0].map((q) => q.join())),
      );
      return [...a].filter((k) => b.has(k)).length;
    });
    const key = [id, ...result].join();
    counts[key] = (counts[key] ?? 0) + 1;
  }
}
console.log(counts);
assert.deepEqual(counts, { single: 15, "Q2379418,1,1": 15 });
