import fs from "node:fs";
import assert from "node:assert/strict";
import { auditBudget } from "./budget.ts";
import { toPolities } from "../../src/data/loader.ts";
import { mergeYear, runtimeOverlays } from "../../src/data/merge.ts";
import { displayBorders } from "../../src/globe/border-display.ts";
import { shoreFit, isLand } from "../../src/globe/shore-fit.ts";
import clip from "polygon-clipping";
import { format } from "prettier";
const pace = auditBudget(),
  d = "docs/review/boundaries/",
  get = (p) => JSON.parse(fs.readFileSync(p));
const m = fs
  .readFileSync("coverage/boundaries/inventory.jsonl", "utf8")
  .trim()
  .split("\n")
  .map(JSON.parse);
const remote = get(d + "east-1000-remote.json");
const nodes = ["east", "sea"].flatMap((n) =>
  get("src/data/" + n + "-1000-nodes.json"),
);
const all = runtimeOverlays(
    get("public/data/overlay/east-asia.geojson").features,
    false,
  ),
  atlas = get("public/data/base/coast.json");
const result = [];
for (const [v, { start, file, choices }] of m.entries()) {
  if (start < 1000 || start > 1499) continue;
  await pace();
  const pending = remote.filter((r) => r[0] === v);
  const rows = mergeYear(
    toPolities(get("public/data/base/" + file)),
    all,
    start,
    new Set(choices),
  );
  const byRow = new Map(rows.map((r, i) => [r.properties.row, i]));
  const checks = nodes.filter(([a, b]) => byRow.has(a) && byRow.has(b));
  if (!pending.length && !checks.length) continue;
  const fills = shoreFit(displayBorders(rows), (x, y) => isLand(atlas, x, y));
  const parts = (i) => {
    const g = fills[i].geometry;
    return g.type === "Polygon" ? [g.coordinates] : g.coordinates;
  };
  for (const [, i, j, k, l] of pending) {
    assert.deepEqual(clip.intersection(parts(i)[j], parts(k)[l]), []);
    result.push([v, "contact", i, j, k, l]);
  }
  for (const [a, b, x, y] of checks) {
    const p = parts(byRow.get(a)),
      q = parts(byRow.get(b));
    for (const r of [p, q])
      assert(
        r.flat(2).some(([u, w]) => x === u && y === w),
        JSON.stringify([v, a, b, x, y]),
      );
    assert.deepEqual(clip.intersection(p, q), []);
    result.push([v, "point", a, b, x, y]);
  }
}
assert.equal(result.filter((r) => r[1] === "contact").length, 8);
for (const [a, b, x, y] of nodes)
  assert(result.some((r) => r.slice(2).join() === [a, b, x, y].join()));
fs.writeFileSync(
  d + "south-1000-cross.json",
  await format(JSON.stringify(result), { parser: "json" }),
);
