import fs from "node:fs";
import clip from "polygon-clipping";
import { auditBudget } from "./budget.ts";
import { area, bounds } from "../remaining/measure.ts";
import { toPolities } from "../../src/data/loader.ts";
import { mergeYear, runtimeOverlays } from "../../src/data/merge.ts";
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
import {
  markDisplayCuts,
  withoutEurope1000Cuts,
  displayCutNote,
} from "../../src/data/display-cuts.ts";
import process from "node:process";
import { format } from "prettier";
import { Resvg, initWasm } from "@resvg/resvg-wasm";
const draft = process.argv.includes("--preview");
const docs = "docs/review/boundaries/europe-1000-";
const rules = get("data-src/european-contacts.json").rules;
assert.deepEqual(
  rules,
  get(docs + "draft.json").rules.map((x) => ({ ...x, reviewed: !draft })),
);
const multi = (f) =>
  f.geometry.type === "Polygon"
    ? [f.geometry.coordinates]
    : f.geometry.coordinates;
const ledger = [],
  panels = [];
const path = (m, c) =>
  '<path fill="' +
  c +
  '" fill-rule="evenodd" d="' +
  m
    .flat()
    .map((r) => "M" + r.map((p) => p.join()).join("L") + "Z")
    .join("") +
  '"/>';
for (const [v, { file, start, end, choices }] of inv.entries()) {
  if (start < 1000 || start > 1499) continue;
  await pace();
  const r = rules.find((t) => t.start === start);
  const base = toPolities(get("public/data/base/" + file));
  const render = (y, prior = false) => {
    let rows = mergeYear(base, all, y, new Set(choices));
    if (draft) rows = markDisplayCuts(rows, y, true);
    return shoreFit(
      displayBorders(prior ? withoutEurope1000Cuts(rows) : rows),
      (x, y) => isLand(atlas, x, y),
    );
  };
  const old = render(start, true),
    now = render(start);
  assert.deepEqual(now, render(Math.min(1499, end)));
  const changes = now.filter(
    (f, i) => JSON.stringify(f.geometry) !== JSON.stringify(old[i].geometry),
  );
  assert.deepEqual(
    changes.map((f) => f.properties.row),
    r ? [r.row] : [294, 295].includes(v) ? [3953] : [],
    String(v),
  );
  if (!r) continue;
  assert.equal(r.end, Math.min(1499, end));
  const i = now.indexOf(changes[0]),
    orig = multi(old[i]),
    result = multi(now[i]);
  const a = orig[r.part],
    b = [result[r.part], ...result.slice(orig.length)];
  for (const [j, p] of orig.entries())
    if (j !== r.part) assert.deepEqual(p, result[j]);
  const masks = r.keep.map((k) => {
    const f = now.find((f) => f.properties.row === k.row);
    assert(displayCutNote(f.properties).includes(r.note_ko));
    return multi(f)[k.part];
  });
  assert(displayCutNote(now[i].properties).includes(r.note_ko));
  for (const q of masks) assert.equal(area(clip.intersection(b, q)), 0);
  const hit = clip.intersection(a, clip.union(...masks));
  const delta = area(
    clip.xor(clip.union(a, ...masks), clip.union(b, ...masks)),
  );
  assert(delta < 0.001, "union " + v + " " + delta);
  for (const ring of b.flat()) {
    assert.deepEqual(ring[0], ring.at(-1));
    assert(!firstCrossing(ring));
  }
  ledger.push([
    v,
    start,
    r.end,
    r.row,
    r.part,
    r.keep.length,
    area(hit),
    delta,
    b.length,
    bounds(hit),
  ]);
  const [l, s, h, n] = bounds(hit),
    w = Math.max(h - l, (n - s) * 1.5) * 1.15;
  panels.push(
    [[a], b]
      .map(
        (shape, k) =>
          '<svg x="' +
          k * 360 +
          '" y="' +
          panels.length * 240 +
          '" width="360" height="240" viewBox="' +
          [(l + h - w) / 2, -(s + n) / 2 - w / 3, w, (w * 2) / 3].join(" ") +
          '"><g transform="scale(1,-1)">' +
          path(masks, "#eda85d") +
          path(shape, "#6cadc8") +
          (k ? "" : path(hit, "#bf2464")) +
          "</g></svg>",
      )
      .join(""),
  );
}
assert.equal(ledger.length, 23);
await initWasm(fs.readFileSync("node_modules/@resvg/resvg-wasm/index_bg.wasm"));
fs.writeFileSync(
  docs + "contacts.png",
  new Resvg(
    '<svg xmlns="http://www.w3.org/2000/svg" width="720" height="' +
      panels.length * 240 +
      '"><rect width="100%" height="100%" fill="#0b1929"/>' +
      panels.join("") +
      "</svg>",
  )
    .render()
    .asPng(),
);
fs.writeFileSync(
  docs + "measures.json",
  await format(JSON.stringify(ledger), { parser: "json" }),
);
