// Draw the fixed-seed sample of outline points for a period review, and list
// overlaps between countries in every state.
// Usage: node scripts/boundaries/period-samples.ts START END
import { strict as assert } from "node:assert";
import { createHash } from "node:crypto";
import { writeFileSync } from "node:fs";
import type { MultiPolygon, Polygon } from "polygon-clipping";
import { displayStates, draw, useStep } from "./states.ts";
import {
  area,
  bounds,
  intersect,
  overlaps,
  width,
} from "../remaining/measure.ts";
import { region, zones } from "./batches.ts";
import { auditBudget } from "./budget.ts";

const [from, to] = process.argv.slice(2, 4).map(Number);
assert(from <= to);
useStep("detours");
// Mulberry32. The seed is the first year of the period.
let state = from;
const random = () => {
  state = (state + 0x6d2b79f5) | 0;
  let t = Math.imul(state ^ (state >>> 15), 1 | state);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
};
const total = 200;
const wanted = Array.from({ length: total }, (_, i) => ({
  zone: i % zones.length,
  year: from + Math.floor(random() * (to - from + 1)),
  at: random(),
}));

type Fill = { id: string; name: string; poly: Polygon; key: string };
const samples: object[] = [];
const faults = new Map<string, object>();
const seen = new Set<string>();
const pace = auditBudget();
for (const e of displayStates(from, to)) {
  const { start, end } = e;
  const rows = draw(e, "detours");
  const fills: (Fill & { b: ReturnType<typeof bounds> })[] = rows.flatMap(
    ({ geometry: g, properties: p }) =>
      (
        (g.type === "Polygon" ? [g.coordinates] : g.coordinates) as MultiPolygon
      ).map((poly) => ({
        id: p.id,
        name: p.name,
        poly,
        b: bounds([poly]),
        key: createHash("sha1").update(JSON.stringify(poly)).digest("base64"),
      })),
  );
  const here = wanted
    .map((w, i) => ({ ...w, i }))
    .filter((w) => w.year >= start && w.year <= end);
  for (const w of here) {
    const edges: { a: number[]; b: number[]; sum: number; id: string }[] = [];
    let sum = 0;
    for (const f of fills)
      for (const ring of f.poly)
        for (let k = 1; k < ring.length; k++) {
          const [a, b] = [ring[k - 1], ring[k]];
          if (Math.abs(a[0] - b[0]) > 180 || region(a, b) !== w.zone) continue;
          const mid = ((a[1] + b[1]) / 2) * (Math.PI / 180);
          sum += Math.hypot((a[0] - b[0]) * Math.cos(mid), a[1] - b[1]);
          edges.push({ a, b, sum, id: f.name });
        }
    const pick = edges.find((x) => x.sum >= w.at * sum);
    samples.push({
      n: w.i + 1,
      zone: zones[w.zone],
      year: w.year,
      lat: pick && +((pick.a[1] + pick.b[1]) / 2).toFixed(4),
      lng: pick && +((pick.a[0] + pick.b[0]) / 2).toFixed(4),
      country: pick?.id ?? null,
    });
  }
  for (const [i, a] of fills.entries())
    for (const b of fills.slice(i + 1)) {
      if (a.id === b.id || !overlaps(a.b, b.b)) continue;
      const key = a.key + b.key;
      if (seen.has(key)) continue;
      seen.add(key);
      await pace();
      for (const g of intersect([a.poly], [b.poly])) {
        const km2 = area([g]);
        if (km2 < 1e-6) continue;
        const box = bounds([g]).map((v) => +v.toFixed(3));
        const fault = [a.name, b.name, ...box].join("|");
        if (!faults.has(fault))
          faults.set(fault, {
            year: start,
            a: a.name,
            b: b.name,
            km2,
            wide: width([g]),
            box,
          });
      }
    }
  console.log(start, samples.length, faults.size);
}
samples.sort((a, b) => (a as { n: number }).n - (b as { n: number }).n);
assert.equal(samples.length, total);
writeFileSync(
  `coverage/boundaries/samples-${from}-${to}.json`,
  JSON.stringify(samples, null, 1) + "\n",
);
writeFileSync(
  `coverage/boundaries/overlaps-${from}-${to}.json`,
  JSON.stringify([...faults.values()], null, 1) + "\n",
);
