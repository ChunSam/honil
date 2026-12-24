import clip, { type Polygon } from "polygon-clipping";
import lanka from "../../data-src/lanka-islands.json" with { type: "json" };
import { displayBorders } from "../../src/globe/border-display.ts";
import { shoreFit, isLand } from "../../src/globe/shore-fit.ts";
import { strict as assert } from "node:assert";
import { readFileSync, writeFileSync } from "node:fs";
import { get, hash } from "./regional-views.ts";
import { islandPixels } from "./island-pixels.ts";
import { toPolities } from "../../src/data/loader.ts";
import nodes from "../../src/data/south-nodes.json" with { type: "json" };
const root = "coverage/boundaries/1-south-asia/screens/";
const folder = root + hash(readFileSync(root + "index.json")) + "/";
const atlas = get("public/data/base/coast.json");
let samples = 0,
  countries = 0;
const outside: number[][] = [],
  contacts = [],
  changed = [];
for (const { v, file, changed: paired, frames, digest } of get(
  root + "index.json",
)) {
  const plan = get(root + v + ".json", digest);
  for (const p of plan.components) samples += p.samples;
  countries += plan.countries.length;
  if (!paired) continue;
  const rows = toPolities(get("public/data/base/" + file));
  const byRow = new Map(rows.map((r) => [r.properties.row, r]));
  const active: { ring: number[][] }[] = [];
  for (const [s, d, x, y] of nodes) {
    const r = byRow.get(d);
    if (!byRow.has(s) || !r) continue;
    const g = r.geometry;
    const rings = g.type === "Polygon" ? g.coordinates : g.coordinates.flat();
    for (const ring of rings)
      for (let i = 1; i < ring.length; i++) {
        const [a, b] = ring[i - 1],
          [c, e] = ring[i],
          dx = c - a,
          dy = e - b;
        const t = ((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy);
        if (t > 0 && t < 1 && Math.hypot(x - a - t * dx, y - b - t * dy) < 1e-6)
          active.push({ ring: [ring[i - 1], [x, y], ring[i]] });
      }
  }
  const source = rows.filter((f) => f.properties.id === "Q5724");
  assert.equal(source.length, 1);
  const old = shoreFit(displayBorders(source), (x, y) => isLand(atlas, x, y))[0]
    .geometry;
  assert.equal(old.type, "Polygon");
  const gaps = clip.difference(
    [lanka.rules[0].ring] as Polygon,
    old.coordinates as Polygon,
  );
  assert.equal(gaps.length, 13);
  for (const [ring] of gaps) active.push({ ring });
  if (v <= 140)
    active.push(
      {
        ring: [
          [77.158, 8.285],
          [77.218, 8.348],
        ],
      },
      {
        ring: [
          [76.846, 10.477],
          [76.872, 10.609],
        ],
      },
    );
  if (v >= 186)
    active.push(
      {
        ring: [
          [89.871, 25.771],
          [89.879, 25.787],
        ],
      },
      {
        ring: [
          [68.535, 23.764],
          [68.632, 23.805],
        ],
      },
    );
  for (const [i, f] of frames.entries()) {
    const path = (mode: string) => folder + v + "-" + mode + "-" + i + ".jpg";
    const n = islandPixels(
      readFileSync(path("old")),
      readFileSync(path("new")),
      v,
      f,
      outside,
      active,
    );
    if (n) changed.push([v, i, n]);
    if (
      [8.2, 6.48, 9.51, 9.21, 7.55, 8.316, 10.54, 25.779, 23.784].includes(
        f[0],
      ) &&
      f[2] === 0.08
    )
      contacts.push([v, i, n]);
  }
}
assert.equal(contacts.length, 82 * 15 + 35 * 6 + 2 * 6);
const report = { samples, countries, contacts, changed, outside };
console.log(
  samples,
  countries,
  contacts.length,
  changed.length,
  outside.length,
  changed.slice(0, 5),
);
writeFileSync(
  "docs/review/boundaries/south-ce-pixels.json",
  JSON.stringify(report) + "\n",
);
