import { strict as assert } from "node:assert";
import { readFileSync, writeFileSync } from "node:fs";
import { get, hash } from "./regional-views.ts";
import { islandPixels } from "./island-pixels.ts";
import { toPolities } from "../../src/data/loader.ts";
import nodes from "../../src/data/sea-nodes.json" with { type: "json" };
const root = "coverage/boundaries/1-southeast-asia/screens/";
const folder = root + hash(readFileSync(root + "index.json")) + "/";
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
  assert(active.length);
  if (v === 148)
    active.push({
      ring: [
        [80.206, 15.457],
        [80.368, 15.857],
      ],
    });
  if (v >= 181 && v <= 185)
    active.push({
      ring: [
        [68.535, 23.764],
        [68.632, 23.805],
      ],
    });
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
    if ([15.796, 23.784, 13.078892, 11.53].includes(f[0]))
      contacts.push([v, i, n]);
  }
}
assert.equal(contacts.length, 378);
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
  "docs/review/boundaries/sea-ce-pixels.json",
  JSON.stringify(report) + "\n",
);
