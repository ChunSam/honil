import fs from "node:fs";
import assert from "node:assert/strict";
import clip from "polygon-clipping";
import { Resvg, initWasm } from "@resvg/resvg-wasm";
import { area, bounds } from "../remaining/measure.ts";
import { toPolities } from "../../src/data/loader.ts";
import { markDisplayCuts } from "../../src/data/display-cuts.ts";
import { firstCrossing } from "../../src/globe/ring-check.ts";
import { displayBorders } from "../../src/globe/border-display.ts";
import { shoreFit, isLand } from "../../src/globe/shore-fit.ts";
import { mergeYear, runtimeOverlays } from "../../src/data/merge.ts";
import { format } from "prettier";
const d = "docs/review/boundaries/",
  get = (f) => JSON.parse(fs.readFileSync(f));
const inv = fs
  .readFileSync("coverage/boundaries/inventory.jsonl", "utf8")
  .trim()
  .split("\n")
  .map(JSON.parse);
const raw = get("data-raw/cliopatria/cliopatria.geojson").features;
const atlas = get("public/data/base/coast.json"),
  all = runtimeOverlays(
    get("public/data/overlay/east-asia.geojson").features,
    false,
  );
const show = (rows) =>
  shoreFit(displayBorders(rows), (x, y) => isLand(atlas, x, y));
const parts = (f) =>
  f.geometry.type === "Polygon"
    ? [f.geometry.coordinates]
    : f.geometry.coordinates;
const summary = [];
const rules = get("data-src/display-cuts.json").filter((r) =>
  [2838].includes(r.rows[0]),
);
assert.equal(rules.length, 1);
import { auditBudget } from "./budget.ts";
const pace = auditBudget();
const panels = [];
for (const [v, { file, start, end, choices }] of inv.entries()) {
  const active = rules.filter((r) => start >= r.start && start <= r.end);
  if (!active.length) continue;
  assert(active.every((r) => end <= r.end));
  await pace();
  const rows = mergeYear(
    toPolities(get("public/data/base/" + file)),
    all,
    start,
    new Set(choices),
  );
  const base = rows.map((f) =>
    active.some((r) => r.rows.includes(f.properties.row))
      ? { ...f, properties: { ...f.properties } }
      : f,
  );
  const old = show(base),
    next = show(markDisplayCuts(base, start, true));
  for (const [i, f] of old.entries())
    if (!active.some((r) => r.rows.includes(f.properties.row)))
      assert.deepEqual(f.geometry, next[i].geometry);
  for (const r of active) {
    const i = rows.findIndex((f) => f.properties.id === r.trim),
      j = rows.findIndex((f) => f.properties.id === r.retain);
    const a = rows[i].properties.row,
      b = rows[j].properties.row;
    const x = parts(old[i]),
      y = parts(old[j]),
      z = parts(next[i]),
      hit = clip.intersection(x, y);
    assert(area(hit) > 0);
    assert.deepEqual(clip.intersection(z, y), []);
    const error = clip.xor(clip.union(x, y), clip.union(z, y));
    assert(area(clip.difference(z, x)) < 1e-5);
    assert(area(clip.difference(x, z, y)) < 1e-5);
    for (const ring of error.flat()) {
      const [u, w] = ring[0];
      for (let i = 2; i < ring.length; i++) {
        const [m, n] = ring[i - 1],
          [p, q] = ring[i];
        assert(Math.abs((m - u) * (q - w) - (p - u) * (n - w)) < 1e-12);
      }
    }
    const points = new Set(z.flat(2).map((p) => p.join()));
    const lost = x.flat(2).filter((p) => !points.has(p.join()));
    for (const point of lost)
      assert(
        hit.flat().some((ring) =>
          ring.some(([x, y], i) => {
            if (!i) return false;
            const [a, b] = ring[i - 1];
            return (
              (y === b &&
                point[1] === y &&
                (point[0] - x) * (point[0] - a) <= 0) ||
              (x === point[0] && y === point[1])
            );
          }),
        ),
      );
    for (const p of z) for (const ring of p) assert(!firstCrossing(ring));
    summary.push([
      v,
      start,
      end,
      a,
      b,
      area(clip.intersection(parts(raw[a]), parts(raw[b]))),
      area(hit),
      bounds(hit),
      lost,
    ]);
    if (start === r.start && !summary.slice(0, -1).some((s) => s[3] === a)) {
      const path = (m, c) =>
        '<path fill="' +
        c +
        '" fill-rule="evenodd" d="' +
        m
          .flat()
          .map((ring) => "M" + ring.map((pt) => pt.join()).join("L") + "Z")
          .join("") +
        '"/>';
      const [l, s, h, n] = bounds(hit),
        w = Math.max(h - l, (n - s) * 1.5) * 1.45;
      panels.push(
        [x, z]
          .map(
            (shape, k) =>
              '<svg x="' +
              k * 360 +
              '" y="' +
              panels.length * 240 +
              '" width="360" height="240" viewBox="' +
              [(l + h - w) / 2, -(s + n) / 2 - w / 3, w, (w * 2) / 3].join(
                " ",
              ) +
              '"><g transform="scale(1,-1)">' +
              path(y, "#eda85d") +
              path(shape, "#6cadc8") +
              (k ? "" : path(hit, "#bf2464")) +
              "</g></svg>",
          )
          .join(""),
      );
    }
  }
}
assert.equal(panels.length, 1);
assert.equal(summary.length, 25);
await initWasm(fs.readFileSync("node_modules/@resvg/resvg-wasm/index_bg.wasm"));
fs.writeFileSync(
  d + "europe-500-idrisid.png",
  new Resvg(
    '<svg xmlns="http://www.w3.org/2000/svg" width="720" height="240">' +
      panels.join("") +
      "</svg>",
  )
    .render()
    .asPng(),
);
fs.writeFileSync(
  d + "europe-500-idrisid.json",
  await format(JSON.stringify(summary), { parser: "json" }),
);
