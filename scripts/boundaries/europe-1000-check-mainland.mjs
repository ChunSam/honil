import fs from "node:fs";
import clip from "polygon-clipping";
import { auditBudget } from "./budget.ts";
import { area, bounds } from "../remaining/measure.ts";
import { toPolities } from "../../src/data/loader.ts";
import { mergeWithPockets, runtimeOverlays } from "../../src/data/merge.ts";
import { displayBorders } from "../../src/globe/border-display.ts";
import { shoreFit, isLand } from "../../src/globe/shore-fit.ts";
import { firstCrossing } from "../../src/globe/ring-check.ts";
const get = (f) => JSON.parse(fs.readFileSync(f)),
  pace = auditBudget();
const inv = fs
  .readFileSync("coverage/boundaries/inventory.jsonl", "utf8")
  .trim()
  .split("\n")
  .map(JSON.parse);
const all = runtimeOverlays(
    get("public/data/overlay/east-asia.geojson").features,
    false,
  ),
  atlas = get("public/data/base/coast.json");
import assert from "node:assert/strict";
import process from "node:process";
import { createHash } from "node:crypto";
const preview = process.argv.includes("--preview");
const { rules, masks } = get("data-src/coastal-pockets.json");
for (const [h, p] of Object.entries(masks))
  assert.equal(createHash("sha256").update(JSON.stringify(p)).digest("hex"), h);
const multi = (f) =>
  f.geometry.type === "Polygon"
    ? [f.geometry.coordinates]
    : f.geometry.coordinates;
const ledger = [];
for (const [v, { file, start, end, choices }] of inv.entries()) {
  if (start < 1285 || start > 1499) continue;
  await pace();
  const base = toPolities(get("public/data/base/" + file));
  const render = (y, draft) =>
    shoreFit(
      displayBorders(mergeWithPockets(draft, base, all, y, new Set(choices))),
      (x, y) => isLand(atlas, x, y),
      false,
      draft === false ? "preEurope500" : "current",
    );
  const before = render(start, false),
    after = render(start, preview || undefined);
  assert.deepEqual(after, render(Math.min(1499, end), preview || undefined));
  for (const [i, f] of after.entries()) {
    const p = f.properties,
      selected = rules.filter(
        (t) =>
          t.owner === p.id &&
          t.rows.includes(p.row) &&
          start >= t.start &&
          start <= t.end,
      );
    const [r] = selected;
    if (!r) {
      assert.deepEqual(before[i], f);
      continue;
    }
    const a = multi(before[i]),
      b = multi(f);
    assert.equal(a.length, b.length);
    for (const [j, part] of a.entries())
      if (j !== r.part) assert.deepEqual(part, b[j]);
    const x = a[r.part],
      y = b[r.part],
      gaps = selected.flatMap((t) => t.hashes).map((h) => masks[h]);
    for (const ring of y) assert(!firstCrossing(ring));
    const loss = area(clip.difference(x, y));
    assert(loss < 1e-7);
    assert(area(clip.xor(clip.union(x, ...gaps), y)) < 1e-7);
    for (const g of gaps) {
      assert(area(clip.difference(g, y)) < 1e-7);
      for (const other of before)
        for (const q of multi(other)) {
          const [w, s, e, n] = bounds([q]),
            [l, d, h, u] = bounds([g]);
          if (w > h || e < l || s > u || n < d) continue;
          assert(area(clip.intersection(g, q)) < 1e-7);
        }
    }
    for (const t of selected)
      ledger.push([
        v,
        start,
        Math.min(1499, end),
        t.id,
        p.row,
        t.hashes.length,
        area(t.hashes.map((h) => masks[h])),
        loss,
      ]);
  }
}
assert.equal(ledger.length, 38);
fs.writeFileSync(
  "docs/review/boundaries/europe-1000-riviera.csv",
  "state,start,end,id,row,gaps,km2,lossKm2\n" +
    ledger.map((x) => x.join()).join("\n") +
    "\n",
);
