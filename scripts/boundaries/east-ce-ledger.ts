import { strict as assert } from "node:assert";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
const dir = "coverage/boundaries/1-east-asia/",
  docs = "docs/review/boundaries/";
const report = JSON.parse(readFileSync(docs + "1-east-asia.json", "utf8"));
function get(name: string, digest: string) {
  const s = readFileSync(dir + name + ".json", "utf8");
  assert.equal(createHash("sha256").update(s).digest("hex"), digest);
  return JSON.parse(s);
}
const catalog = get("catalog", report.catalog),
  states = get("states", report.ledger);
const observations = report.observations.map(
  ({ digest }: { digest: string }, i: number) => get(String(i), digest),
);
const names = JSON.parse(readFileSync("public/data/names/ko.json", "utf8"));
const summary = [
  "owner,name,first,last,dry,offshore,mixed,studyKeys,exposures,maxKm,window",
];
const entries = new Map<
  string,
  { start: number; end: number; flags: number; max: number; key: string }
>();
for (const { dates, holds, observation } of states) {
  for (const [id] of holds) {
    const row = entries.get(id) ?? {
      start: dates[0],
      end: dates[1],
      flags: 0,
      max: 0,
      key: "",
    };
    row.end = dates[1];
    entries.set(id, row);
  }
  for (const [j, r] of observations[observation].results.entries()) {
    if (r.exposed <= 0.001) continue;
    for (const id of new Set<string>(r.ids)) {
      const e = entries.get(id);
      if (!e) continue;
      e.flags++;
      if (r.maximum > e.max) {
        e.max = r.maximum;
        e.key = catalog.windows[j][0];
      }
    }
  }
}
assert.equal(entries.size, report.expected.countries);
for (const [id, e] of entries) {
  const keys = Object.keys(report.research).filter((k) =>
    k.startsWith(id + "-"),
  );
  const counts = report.byId[id];
  assert.equal(
    keys.reduce((n, k) => n + report.research[k], 0),
    counts[0] + counts[1] + counts[2],
  );
  summary.push(
    [
      id,
      names[id],
      e.start,
      e.end,
      ...counts,
      keys.length,
      e.flags,
      e.max.toFixed(3),
      '"' + e.key + '"',
    ].join(","),
  );
}
writeFileSync(docs + "east-ce-coast.csv", summary.join("\n") + "\n");
