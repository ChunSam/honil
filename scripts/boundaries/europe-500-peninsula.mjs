import { isDeepStrictEqual } from "node:util";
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
import {
  fitPeninsula,
  peninsulaRules,
  medievalItaly,
} from "../../src/data/peninsula.ts";
import { auditBudget } from "./budget.ts";
const pace = auditBudget();
import iberia from "../../data-src/iberian-peninsula.json" with { type: "json" };
const spain = process.argv.includes("--iberia");
const recipes = { rules: spain ? iberia.rules : medievalItaly };
const west = spain ? -3.1 : 9,
  east = spain ? 1 : 18.9,
  north = spain ? 40.8 : 44,
  south = spain ? 35.8 : 37.8;
const cellCheck = process.argv.includes("--cells");
const cells = new Set(
  JSON.parse(
    fs.readFileSync("coverage/boundaries/2-europe/catalog.json"),
  ).windows.map(([k]) => k),
);
const gains = {};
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
const pieces = clip.intersection(
  land[4],
  spain
    ? [
        [
          [west, south],
          [east, south],
          [east, north],
          [west, north],
          [west, south],
        ],
      ]
    : [
        [
          [9, 44],
          [9, 37.8],
          [18.9, 37.8],
          [18.9, 40.8],
          [16, 42.6],
          [13, 44],
          [9, 44],
        ],
      ],
);
assert.equal(pieces.length, spain ? 3 : 1);
const part = [pieces.sort((a, b) => area([b]) - area([a]))[0]];
const mask = part[0],
  extent = bounds(part);
const seen = new Set(),
  ledger = [];
for (const rule of recipes.rules) {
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
  '<svg xmlns="http://www.w3.org/2000/svg" width="960" height="1512"><rect width="960" height="1512" fill="#0b1929"/>';
const examples = spain ? [661, 705, 936, 947] : [500, 510, 555, 561];
for (const [v, { file, start, end, choices }] of inv.entries()) {
  if (spain ? start < 623 || start > 999 : start < 500 || start > 568) continue;
  if (cellCheck && !recipes.rules.some((r) => start >= r.start && end <= r.end))
    continue;
  await pace();
  const base = toPolities(get("base/" + file));
  const show = (year, mode) =>
    shoreFit(
      displayBorders(mergeYear(base, all, year, new Set(choices))),
      (x, y) => isLand(atlas, x, y),
      false,
      mode,
    );
  const raw = show(start, "baseline"),
    before = fitPeninsula(raw, preview, false, false),
    after = fitPeninsula(raw, preview);
  assert.deepEqual(after, fitPeninsula(show(end, "baseline"), preview));
  if (!preview) assert.deepEqual(after, show(start, "current"));
  const changes = after.filter((f, i) => !isDeepStrictEqual(f, before[i]));
  assert.equal(
    changes.length,
    recipes.rules.some((r) => start >= r.start && end <= r.end) ? 1 : 0,
    String(start),
  );
  if (!changes.length) continue;
  const f = changes[0],
    i = after.indexOf(f),
    p = f.properties,
    r = peninsulaRules(p, preview).find((r) => recipes.rules.includes(r));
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
    added.every(
      (poly) =>
        bounds([poly])[3] < north &&
        bounds([poly])[0] > west &&
        bounds([poly])[2] < east,
    ),
  );
  const fixed = new Set(b[0].map((x) => x.join()));
  for (const pt of a[0])
    if (pt[1] >= north || pt[1] < south || pt[0] < west || pt[0] > east)
      assert(fixed.has(pt.join()), "lost vertex " + start + " " + pt);
  const keep = old.filter(
    (g) =>
      bounds([g])[3] >= north ||
      bounds([g])[0] <= west ||
      bounds([g])[2] >= east ||
      others.some((q) => clip.intersection(q, g).length),
  );
  assert(
    area(clip.xor(remaining, keep)) < 1e-7,
    "unexpected residual " + start,
  );
  if (cellCheck) {
    const portions = {};
    let sum = 0;
    for (let x = Math.floor(west * 2); x < east * 2; x++)
      for (let y = Math.floor(south * 2); y < north * 2; y++) {
        const key = [4, x, y].join();
        const box = [
          [
            [x, y],
            [x + 1, y],
            [x + 1, y + 1],
            [x, y + 1],
            [x, y],
          ].map((p) => p.map((c) => c / 2)),
        ];
        const n = area(clip.intersection(added, box));
        if (n > 1e-7) portions[key] = [n, cells.has(key)];
        sum += n;
      }
    assert(
      Math.abs(sum - area(added)) < 0.01,
      JSON.stringify([v, sum, area(added)]),
    );
    gains[v] = portions;
  }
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
              [
                spain ? 80 + 80 * (x - west) : 25 + 50 * (x - 10),
                15 + (spain ? 80 : 56) * (north - y),
              ].join(),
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
assert.equal(ledger.length, spain ? 19 : 8);
assert.deepEqual(
  seen,
  new Set(recipes.rules.flatMap((r) => Object.keys(r.parts).map(Number))),
);
await initWasm(fs.readFileSync("node_modules/@resvg/resvg-wasm/index_bg.wasm"));
const prefix = spain
  ? "docs/review/boundaries/europe-500-iberia"
  : "docs/review/boundaries/europe-500-peninsula";
if (cellCheck)
  fs.writeFileSync(prefix + "-cells.json", JSON.stringify(gains) + "\n");
fs.writeFileSync(prefix + ".png", new Resvg(svg + "</svg>").render().asPng());
fs.writeFileSync(
  prefix + ".csv",
  "v,start,end,rule,row,part,additions,addedKm2,holds,heldKm2\n" +
    ledger.map((r) => r.join()).join("\n") +
    "\n",
);
