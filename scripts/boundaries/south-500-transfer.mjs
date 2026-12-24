import fs from "node:fs";
import assert from "node:assert/strict";
import { format } from "prettier";
import { toPolities } from "../../src/data/loader.ts";
import { mergeYear, runtimeOverlays } from "../../src/data/merge.ts";
import { displayBorders } from "../../src/globe/border-display.ts";
import { isLand, shoreFit } from "../../src/globe/shore-fit.ts";
import { firstCrossing } from "../../src/globe/ring-check.ts";
import { area } from "../remaining/measure.ts";
import clip from "polygon-clipping";
const d = "docs/review/boundaries/",
  get = (p) => JSON.parse(fs.readFileSync(p)),
  read = (f) => get("public/data/" + f);
const inv = fs
  .readFileSync("coverage/boundaries/inventory.jsonl", "utf8")
  .trim()
  .split("\n")
  .map(JSON.parse);
const nodes = get("src/data/south-500-parts.json"),
  sea = get("src/data/sea-500-nodes.json").filter(([s]) => s === 3441);
const remote = get(d + "east-500-remote.json"),
  raw = get(d + "south-500-raw.json");
const key = ([v, i, j, k, l]) =>
  [v, ...[[i, j].join(), [k, l].join()].sort()].join();
const handoff = new Map(remote.map((a) => [key(a), a]));
assert.equal(handoff.size, 37);
for (const s of handoff.keys()) assert(raw.some((r) => key(r) === s));
const all = runtimeOverlays(read("overlay/east-asia.geojson").features, false),
  atlas = read("base/coast.json");
const result = [];
for (const [v, { start, end, file, choices, output }] of inv.entries()) {
  const ids = new Set(output.flatMap((r) => r[2]));
  const active = (start > 999 || start < 500 ? nodes : sea).filter(
    ([s, t]) => ids.has(s) && ids.has(t),
  );
  const pairs = [...new Set(active.map(([s, t]) => s + "," + t))];
  if (!pairs.length && !remote.some((r) => r[0] === v)) continue;
  const rows = mergeYear(
    toPolities(read("base/" + file)),
    all,
    start,
    new Set(choices),
  );
  const show = shoreFit(displayBorders(rows), (x, y) => isLand(atlas, x, y));
  const parts = (f) =>
    f.geometry.type === "Polygon"
      ? [f.geometry.coordinates]
      : f.geometry.coordinates;
  for (const [, i, j, k, l] of remote.filter((a) => a[0] === v))
    assert.deepEqual(
      clip.intersection(parts(show[i])[j], parts(show[k])[l]),
      [],
    );
  const residual = [];
  for (const p of pairs) {
    const [a, b] = p
      .split(",")
      .map((x) => parts(show.find((f) => f.properties.row === +x)));
    for (const r of b.flat()) assert(!firstCrossing(r));
    const hit = clip.intersection(a, b);
    if (hit.length) {
      assert(start >= 1000);
      residual.push([p, area(hit)]);
    }
  }
  result.push([
    v,
    start,
    end,
    active.length,
    pairs,
    remote.filter((r) => r[0] === v).length,
    residual,
  ]);
}
assert.equal(result.filter((r) => r[1] > 999).length, 7);
fs.writeFileSync(
  d + "south-500-transfer.json",
  await format(JSON.stringify(result), { parser: "json" }),
);
