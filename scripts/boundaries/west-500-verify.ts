import { auditBudget } from "./budget.ts";
import { strict as assert } from "node:assert";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { get, hash, root } from "./regional-views.ts";
import { west500Contacts } from "./west-500-camera.ts";
import samos from "../../data-src/samos-islands.json" with { type: "json" };
import levant from "../../data-src/levant-islands.json" with { type: "json" };
import anatolia from "../../data-src/anatolian-peninsula.json" with { type: "json" };
import { islandPixels } from "./island-pixels.ts";
const out = root + "2-west-asia/screens/";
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
  const active = [...samos.rules, ...levant.rules, ...anatolia.rules].filter(
    (r) => r.start <= start && r.end >= start,
  );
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
      active,
    );
    if (delta) changed.push([v, i, delta]);
    deltas.push(delta);
  }
  for (const [lat, lon] of west500Contacts(start)) {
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
assert.equal(contacts.length, 105 * 20 + 10 * 4);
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
