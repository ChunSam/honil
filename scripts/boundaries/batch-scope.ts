import { strict as assert } from "node:assert";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { owned, periodsFor, type auditRegion } from "./regional.ts";
import { auditBudget } from "./budget.ts";
import { zones } from "./batches.ts";
export const studyKeys: Parameters<typeof auditRegion>[3][] = [
  (id, _j, _dates, x, y) =>
    [
      id,
      x < 115 ? "west" : x < 124 ? "central" : x < 131 ? "peninsula" : "east",
      y < 28 ? "south" : y < 40 ? "mid" : "north",
    ].join("-"),
  (id, _j, _dates, x, y) =>
    [
      id,
      x < 100 ? "west" : x < 107 ? "central" : "east",
      y < 0 ? "south" : y < 13 ? "mid" : "north",
    ].join("-"),
];
export async function freezeScope(era: number, zone: number) {
  const root = "coverage/boundaries/",
    docs = "docs/review/boundaries/";
  const read = (s: string) => readFileSync(s, "utf8");
  const manifest = read(root + "inventory.jsonl");
  assert.equal(
    createHash("sha256").update(manifest).digest("hex"),
    JSON.parse(read(docs + "inventory.json")).inventory,
  );
  const batch = JSON.parse(read(docs + "batches.json")).groups[
    era * zones.length + zone
  ];
  const pace = auditBudget();
  const entries = new Map<string, number[]>();
  let total = 0;
  for (const [v, line] of manifest.trim().split("\n").entries()) {
    const s = JSON.parse(line),
      dates = periodsFor(era, s.start, s.end);
    if (!dates) continue;
    await pace();
    const g = JSON.parse(read(root + "graphs/" + v + ".json")),
      b = JSON.parse(read(root + "batches/" + v + ".json"));
    assert.equal(b.view, v);
    for (const [i] of owned(g.paths, b.owners, zone)) {
      const id = s.output[i][0],
        row = entries.get(id) ?? [dates[0], 0, 0];
      row[1] = dates[1];
      row[2]++;
      total++;
      entries.set(id, row);
    }
  }
  assert.equal(total, batch.refs);
  assert.equal(entries.size, batch.countries);
  const csv =
    [
      "owner,first,last,refs",
      ...[...entries].map(([id, r]) => [id, ...r].join()),
    ].join("\n") + "\n";
  const dest = docs + era + "-" + zones[zone] + "-scope.csv";
  if (existsSync(dest)) assert.equal(read(dest), csv);
  else writeFileSync(dest, csv, { flag: "wx" });
  return entries;
}
