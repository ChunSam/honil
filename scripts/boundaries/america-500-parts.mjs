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
for (const { file, start } of get(
  "coverage/boundaries/2-north-america-caribbean/screens/index.json",
)) {
  await pace();
  const raw = toPolities(get("public/data/base/" + file)).filter(
    (f) => f.properties.id === "Q844750" || f.properties.id === "Q2379418",
  );
  for (const f of raw) {
    const { id } = f.properties;
    if (id === "Q844750" ? start > 601 : start > 704) continue;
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
assert.deepEqual(counts, { "Q844750,1,1": 17, "Q2379418,1,1": 32 });
