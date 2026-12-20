import assert from "node:assert/strict";
import fs from "node:fs";
import process from "node:process";
import clip from "polygon-clipping";
import { toPolities } from "../../src/data/loader.ts";
import { mergeYear, runtimeOverlays } from "../../src/data/merge.ts";
import { displayBorders } from "../../src/globe/border-display.ts";
import { shoreFit, isLand } from "../../src/globe/shore-fit.ts";
import { withoutMedievalNodes } from "../../src/data/display-cuts.ts";
import { region } from "./batches.ts";
import { area, bounds, overlaps } from "../remaining/measure.ts";
import { firstCrossing } from "../../src/globe/ring-check.ts";
import nodes from "../../src/data/east-1000-nodes.json" with { type: "json" };
import { format } from "prettier";
import { createHash } from "node:crypto";
import { detailedLand } from "../build-land.ts";
import { auditBudget } from "./budget.ts";
const pace = auditBudget();
const read = (f) => JSON.parse(fs.readFileSync(f));
const raw = read("data-raw/cliopatria/cliopatria.geojson").features;
const report = read("docs/review/boundaries/3-east-asia.json");
const land = (await detailedLand()).features.flatMap(({ geometry: g }) =>
  g.type === "Polygon" ? [g.coordinates] : g.coordinates,
);
const boxes = read("coverage/boundaries/3-east-asia/catalog.json").windows.map(
  ([key]) => {
    const [i, x, y] = key.split(",").map(Number);
    return i === 4 ? [x / 2, y / 2, (x + 1) / 2, (y + 1) / 2] : bounds(land[i]);
  },
);
const scope = [0, 1, 2, 3].map((i) =>
  i < 2
    ? Math.min(...boxes.map((b) => b[i])) - 1
    : Math.max(...boxes.map((b) => b[i])) + 1,
);
const previous = read("docs/review/boundaries/east-1000-pre-nodes.json");
const inv = fs
  .readFileSync("coverage/boundaries/inventory.jsonl", "utf8")
  .trim()
  .split("\n")
  .map(JSON.parse);
const atlas = read("public/data/base/coast.json"),
  overlays = runtimeOverlays(
    read("public/data/overlay/east-asia.geojson").features,
    false,
  );
const multi = (f) =>
  f.geometry.type === "Polygon"
    ? [f.geometry.coordinates]
    : f.geometry.coordinates;
const render = (rows) =>
  shoreFit(displayBorders(rows), (x, y) => isLand(atlas, x, y));
let states = 0,
  added = 0,
  fixed = 0,
  maximum = 0;
const retained = [];
const seen = new Set();
for (const [v, s] of inv.entries()) {
  const ids = new Set(s.output.flatMap((o) => o[2]));
  const applicable = nodes.filter(([a, b]) => ids.has(a) && ids.has(b));
  if (!applicable.length) continue;
  assert((v >= 302 && v <= 309) || v === 321);
  await pace();
  states++;
  const rows = mergeYear(
    toPolities(read("public/data/base/" + s.file)),
    overlays,
    s.start,
    new Set(s.choices),
  );
  const old = render(withoutMedievalNodes(rows)),
    now = render(rows);
  const polygons = now.flatMap((f, i) =>
    multi(f).map((p, index) => ({ i, index, p, b: bounds([p]) })),
  );
  const signature = (arr) =>
    createHash("sha256")
      .update(
        JSON.stringify(
          arr.flatMap((f) =>
            multi(f)
              .filter((p) => overlaps(bounds(p), scope))
              .map((p) => [f.properties.id, p]),
          ),
        ),
      )
      .digest("hex");
  const saved = report.observations[new Map(report.sequence).get(v)].signature;
  assert.equal(signature(old), saved);
  assert.equal(signature(now), saved);
  for (const [i, f] of now.entries()) {
    const targets = applicable.filter((n) => n[1] === f.properties.row);
    if (!targets.length) {
      assert.deepEqual(f, old[i]);
      continue;
    }
    const points = new Set(targets.map((n) => n.slice(2).join()));
    const a = multi(old[i]),
      b = multi(f);
    assert.equal(a.length, b.length);
    for (const [j, p] of b.entries()) {
      assert.equal(p.length, a[j].length);
      for (const [k, r] of p.entries()) {
        const filtered = r.filter((pt) => !points.has(pt.join()));
        assert.deepEqual(filtered, a[j][k]);
        added += r.length - filtered.length;
        if (r.length !== filtered.length) assert(!firstCrossing(r));
      }
      const delta = clip.xor(a[j], p);
      maximum = Math.max(maximum, area(delta));
      for (const vertex of delta.flat(2))
        assert.equal(region(vertex, vertex), v === 321 ? 3 : 2);
      for (const other of polygons)
        if (other.p !== p && overlaps(bounds([p]), other.b)) {
          const hit = clip.intersection(p, other.p);
          if (!hit.length) continue;
          const prior = clip.intersection(
            a[j],
            multi(old[other.i])[other.index],
          );
          for (const piece of hit)
            assert(
              prior.some(
                (existing) =>
                  JSON.stringify(existing) === JSON.stringify(piece),
              ),
            );
          retained.push([
            v,
            i,
            j,
            other.i,
            other.index,
            area(hit),
            bounds(hit),
          ]);
        }
    }
    for (const n of targets) {
      assert(b.flat(2).some((p) => p.join() === n.slice(2).join()));
      seen.add(n.join());
    }
  }
  for (const [, i, j, k, l, size] of previous.conflicts.filter(
    (r) => r[0] === v,
  )) {
    const a = multi(old[i])[j],
      b = multi(old[k])[l];
    assert(Math.abs(area(clip.intersection(a, b)) - size) < 1e-10);
    const source = [i, k].map(
      (idx) => raw[rows[idx].properties.row].geometry.coordinates,
    );
    assert(area(clip.intersection(...source)) < 1e-8);
    assert.deepEqual(clip.intersection(multi(now[i])[j], multi(now[k])[l]), []);
    fixed++;
  }
}
assert.deepEqual([states, seen.size, added, fixed], [9, 5, 17, 9]);
fs.writeFileSync(
  "docs/review/boundaries/east-1000-remote.json",
  await format(JSON.stringify(retained), { parser: "json" }),
);
process.stdout.write(JSON.stringify({ states, added, fixed, maximum }) + "\n");
