import { auditBudget } from "./budget.ts";
import { strict as assert } from "node:assert";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { get, hash, root } from "./regional-views.ts";
import { west1000Contacts } from "./west-1000-camera.ts";
import arch from "../../data-src/medieval-aegean-islands.json" with { type: "json" };
import straits from "../../data-src/straits-islands.json" with { type: "json" };
import { medievalAnatolia } from "../../src/data/peninsula.ts";
import measures from "../../docs/review/boundaries/west-1000-measures.json" with { type: "json" };
import levant from "../../data-src/levant-islands.json" with { type: "json" };

import { islandPixels } from "./island-pixels.ts";
const out = root + "3-west-asia-aegean/screens/";
const index = hash(readFileSync(out + "index.json"));
const outside: number[][] = [],
  contacts = [],
  changed = [];
let samples = 0,
  countries = 0;
for (const { v, start, digest, frames, changed: paired } of get(
  out + "index.json",
)) {
  const p = get(out + v + ".json", digest);
  countries += p.countries.length;
  for (const part of p.components) samples += part.samples;
  if (!paired) continue;
  const active = [
    ...arch.rules.map((r) => ({
      ...r,
      ring: arch.masks[String(r.index) as keyof typeof arch.masks],
    })),
    ...straits.rules.map((r) => ({
      ...r,
      ring: levant.rules.find((t) => t.sha256 === r.sha256)!.ring,
    })),
    ...medievalAnatolia,
  ].filter((r) => r.start <= start && r.end >= start);
  const regions: { ring: number[][] }[] = [...active];
  for (const m of measures)
    if (m[0] === v) {
      const [w, s, e, n] = m[7] as number[];
      regions.push({
        ring: [
          [w, s],
          [w, n],
          [e, s],
          [e, n],
        ],
      });
    }
  const deltas: number[] = [];
  const pace = auditBudget();
  for (const [i, f] of frames.entries()) {
    await pace();
    const path = (m: string) =>
      out + index + "/" + v + "-" + m + "-" + i + ".jpg";
    const deadline = Date.now() + 300000;
    while (!existsSync(path("new")) && process.argv.includes("--follow")) {
      assert(Date.now() < deadline);
      await new Promise((r) => setTimeout(r, 500));
    }
    const delta = islandPixels(
      readFileSync(path("old")),
      readFileSync(path("new")),
      v,
      f,
      outside,
      regions,
    );
    if (delta) changed.push([v, i, delta]);
    deltas.push(delta);
  }
  for (const [lat, lon] of west1000Contacts) {
    const views = [-0.7, 0, 0.7].map((dx) => {
      const i = frames.findIndex(
        ([y, x, h]: number[]) => y === lat && x === lon + dx && h === 0.08,
      );
      assert(i >= 0);
      return [i, deltas[i]];
    });
    contacts.push([v, lat, lon, views]);
  }
  console.log(v, changed.length, outside.length);
}
assert.equal(contacts.length, 69 * west1000Contacts.length);
writeFileSync(
  out + "pixels.json",
  JSON.stringify({ index, samples, countries, contacts, changed, outside }),
);
console.log(
  samples,
  countries,
  contacts.length,
  changed.length,
  outside.length,
);
