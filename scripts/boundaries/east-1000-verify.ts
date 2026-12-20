import { strict as assert } from "node:assert";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { get, hash, root } from "./regional-views.ts";
import { laterContacts } from "./east-500-camera.ts";
import { detailedLand } from "../build-land.ts";
import { auditBudget } from "./budget.ts";
const pace = auditBudget();
const land = (await detailedLand()).features.flatMap(({ geometry: g }) =>
  g.type === "Polygon" ? [g.coordinates] : g.coordinates,
);
const rules = ["later-asian", "insular-japan"].flatMap(
  (name) => get("data-src/" + name + "-islands.json").rules,
);
const applications = readFileSync(
  "docs/review/boundaries/east-1000-register.csv",
  "utf8",
)
  .trim()
  .split("\n")
  .slice(1)
  .map((row) => row.split(","));
import { islandPixels } from "./island-pixels.ts";
const out = root + "3-east-asia/screens/";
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
  const active = applications
    .filter((a) => +a[0] === v)
    .map((a) => {
      const r = rules.find((r) => r.id === a[3]);
      assert(
        r?.reviewed && r.start <= start && start <= r.end && r.index === +a[5],
        a[3],
      );
      const ring = land[r.index][0];
      assert.equal(hash(JSON.stringify(ring)), r.sha256);
      return { ...r, ring };
    });
  const deltas: number[] = [];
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
  for (const [lat, lon] of laterContacts(v)) {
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
assert.equal(contacts.length, 1853);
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
