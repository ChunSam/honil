import fs from "node:fs";
import process from "node:process";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { Resvg, initWasm } from "@resvg/resvg-wasm";
import clip from "polygon-clipping";
import { area, bounds, overlaps } from "../remaining/measure.ts";
import { toPolities } from "../../src/data/loader.ts";
import { mergeYear, runtimeOverlays } from "../../src/data/merge.ts";
import { shoreFit, isLand } from "../../src/globe/shore-fit.ts";
import { firstCrossing } from "../../src/globe/ring-check.ts";
import { displayBorders } from "../../src/globe/border-display.ts";
import { detailedLand } from "../build-land.ts";
import { fitPeninsula, peninsulaRule } from "../../src/data/peninsula.ts";
import { medievalAnatolia as rules } from "../../src/data/peninsula.ts";
import { auditBudget } from "./budget.ts";
const pace = auditBudget();
const preview = process.argv.includes("--preview");
const get = (f) => JSON.parse(fs.readFileSync("public/data/" + f));
const inv = fs
  .readFileSync("coverage/boundaries/inventory.jsonl", "utf8")
  .trim()
  .split("\n")
  .map(JSON.parse);
const all = runtimeOverlays(get("overlay/east-asia.geojson").features, false),
  atlas = get("base/coast.json");
const land = (await detailedLand()).features.flatMap((f) =>
  f.geometry.type === "Polygon"
    ? [f.geometry.coordinates]
    : f.geometry.coordinates,
);
const part = [
  clip
    .intersection(land[4], [
      [
        [25.5, 35.8],
        [32, 35.8],
        [32, 40.15],
        [25.5, 40.15],
        [25.5, 35.8],
      ],
    ])
    .sort((a, b) => area([b]) - area([a]))[0],
];
assert.equal(part.length, 1);
const mask = part[0],
  extent = bounds(part);
const seen = new Set(),
  ledger = [];
for (const rule of rules) {
  assert.deepEqual(mask, [rule.ring]);
  assert.equal(
    createHash("sha256").update(JSON.stringify(rule.ring)).digest("hex"),
    rule.sha256,
  );
}
const multi = (f) =>
  f.geometry.type === "Polygon"
    ? [f.geometry.coordinates]
    : f.geometry.coordinates;
let svg =
  '<svg xmlns="http://www.w3.org/2000/svg" width="960" height="756"><rect width="960" height="756" fill="#0b1929"/>';
const examples = [1000, 1475];
for (const [v, { file, start, end: through, choices }] of inv.entries()) {
  if (start < 1000 || start > 1499) continue;
  await pace();
  const end = Math.min(1499, through);
  const base = toPolities(get("base/" + file));
  const show = (year, mode) =>
    shoreFit(
      displayBorders(mergeYear(base, all, year, new Set(choices))),
      (x, y) => isLand(atlas, x, y),
      false,
      mode,
    );
  const before = show(start, "baseline"),
    after = fitPeninsula(before, preview, false, false);
  assert.deepEqual(
    after,
    fitPeninsula(show(end, "baseline"), preview, false, false),
  );
  if (!preview) assert.deepEqual(after, show(start, "preEurope500"));
  const changes = after.filter((f, i) => f !== before[i]);
  assert.equal(
    changes.length,
    rules.some((r) => start >= r.start && end <= r.end) ? 1 : 0,
    String(start),
  );
  if (!changes.length) continue;
  const f = changes[0],
    i = after.indexOf(f),
    p = f.properties,
    r = peninsulaRule(p, preview);
  assert(r.start <= start && r.end >= end && p.id === r.owner);
  seen.add(p.row);
  const j = r.parts[p.row],
    a = multi(before[i])[j],
    b = multi(f)[j];
  assert.equal(multi(before[i]).length, multi(f).length);
  const others = [];
  before.forEach((g, k) =>
    multi(g).forEach((q, l) => {
      if (i === k && j === l) return;
      assert.deepEqual(multi(after[k])[l], q);
      if (overlaps(extent, bounds([q]))) others.push(q);
    }),
  );
  if (r.hold) others.push(r.hold);
  const added = clip.difference(b, a),
    old = clip.difference(mask, a),
    remaining = clip.difference(mask, b);
  assert(area(added) > 0);
  assert(area(clip.difference(a, b)) < 1e-7, "loss " + start);
  assert(area(clip.difference(added, mask)) < 1e-7, "offshore " + start);
  for (const q of others)
    assert(area(clip.intersection(added, [q])) < 1e-7, "overlap " + start);
  for (const line of b)
    assert(!firstCrossing(line), "self intersection " + start);
  assert(
    added.every((poly) => bounds([poly])[3] < 40.15 && bounds([poly])[2] < 32),
  );
  const fixed = new Set(b[0].map((x) => x.join()));
  for (const pt of a[0])
    if (pt[1] >= 40.15 || pt[1] <= 35.8 || pt[0] <= 25.5 || pt[0] >= 32)
      assert(fixed.has(pt.join()), "lost vertex " + start + " " + pt);
  const keep = old.filter(
    (g) =>
      bounds([g])[3] >= 40.15 ||
      bounds([g])[2] >= 32 ||
      !g[0].some((p) => mask[0].some((a) => p.join() === a.join())) ||
      others.some((q) => clip.intersection(q, g).length),
  );
  assert(
    area(clip.xor(remaining, keep)) < 1e-7,
    "unexpected residual " + start,
  );
  ledger.push([
    v,
    start,
    end,
    r.id,
    p.row,
    j,
    added.length,
    area(added),
    keep.length,
    area(keep),
  ]);
  const index = examples.indexOf(start);
  if (index < 0) continue;
  const path = (polys) =>
    polys
      .flat()
      .map(
        (line) =>
          "M" +
          line
            .map(([x, y]) =>
              [25 + 65 * (x - 25.5), 15 + 77 * (40.15 - y)].join(),
            )
            .join("L") +
          "Z",
      )
      .join("");
  for (const col of [0, 1]) {
    svg +=
      '<svg x="' +
      (5 + 480 * col) +
      '" y="' +
      (5 + 378 * index) +
      '" width="470" height="368"><rect width="470" height="368" fill="#1d4e71"/>';
    for (const [polys, color] of [
      [part, index ? "#81c9a5" : "#dc7892"],
      [col ? remaining : old, "#ffca63"],
      [keep, "#aeb3aa"],
    ])
      svg +=
        '<path d="' +
        path(polys) +
        '" fill="' +
        color +
        '" fill-rule="evenodd"/>';
    svg += "</svg>";
  }
}
assert.equal(
  ledger.length,
  inv
    .slice(293, 362)
    .filter((a) => rules.some((r) => a.start >= r.start && a.end <= r.end))
    .length,
);
assert.deepEqual(
  seen,
  new Set(rules.flatMap((r) => Object.keys(r.parts).map(Number))),
);
await initWasm(fs.readFileSync("node_modules/@resvg/resvg-wasm/index_bg.wasm"));
const prefix = "docs/review/boundaries/west-1000-anatolia";
fs.writeFileSync(prefix + ".png", new Resvg(svg + "</svg>").render().asPng());
fs.writeFileSync(
  prefix + ".csv",
  "v,start,end,rule,row,part,additions,addedKm2,holds,heldKm2\n" +
    ledger.map((r) => r.join()).join("\n") +
    "\n",
);
