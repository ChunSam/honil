import process from "node:process";
import fs from "node:fs";
import assert from "node:assert/strict";
const dir = "docs/review/boundaries/";
const read = (p) => JSON.parse(fs.readFileSync(p));
const report = read(dir + "3-europe.json");
const references = new Map();
const rows = ["owner,study,references,decision"];
for (const [key, n] of Object.entries(report.research)) {
  const [id, region] = key.split("-");
  const status = report.byId[id].slice(1).some(Boolean) ? region : "dry";
  rows.push([id, key, n, status].join());
  references.set(id, (references.get(id) ?? 0) + n);
}
assert.equal(references.size, report.expected.countries);
for (const [id, a] of Object.entries(report.byId))
  assert.equal(
    references.get(id),
    a.reduce((s, x) => s + x, 0),
  );
fs.writeFileSync(dir + "3-europe-research.csv", rows.join("\n") + "\n");
const { failures } = read("coverage/boundaries/3-europe/mainland.json");
fs.writeFileSync(
  dir + "3-europe-ring-holds.csv",
  "firstView,owner,row,part,w,s,e,n,km2\n" +
    failures
      .map(({ v, id, row, j, b, size }) => [v, id, row, j, ...b, size].join())
      .join("\n") +
    "\n",
);
const windows = fs
  .readFileSync(dir + "3-europe-windows.csv", "utf8")
  .trim()
  .split("\n")
  .slice(1);
const multi = windows.filter((line) => line.includes("|")).length;
const total = windows.reduce((sum, line) => sum + line.split("|").length, 0);
assert(report.observations.every((o) => !o.counts.overlap));
const states = read("coverage/boundaries/3-europe/states.json");
const masks = read("data-src/europe-1000-islands.json");
let checked = 0;
for (const state of states) {
  const [start] = state.dates;
  for (const rule of masks.rules) {
    if (start < rule.start || start > rule.end) continue;
    assert(
      !windows.some((w) =>
        w.startsWith('"' + rule.index + '",' + state.v + ","),
      ),
    );
    checked++;
  }
}
assert.equal(checked, 174);
process.stdout.write(
  JSON.stringify({ groups: rows.length - 1, multi, total, checked }),
);
