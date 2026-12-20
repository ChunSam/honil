import { strict as assert } from "node:assert";
import { readFileSync, writeFileSync, copyFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { format } from "prettier";
const docs = "docs/review/boundaries/",
  out = "coverage/boundaries/3-north-america-caribbean-replay/screens/";
const digest = (raw) => createHash("sha256").update(raw).digest("hex");
const read = (name, hash) => {
  const b = readFileSync(name + ".json");
  if (hash) assert.equal(digest(b), hash);
  return JSON.parse(b);
};
const r = read(docs + "3-north-america-caribbean-replay-views"),
  idx = read(out + "index", r.index);
const data = read(out + "pixels"),
  cmp = read(out + "comparisons", r.comparisons);
assert.equal(data.index, r.index);
const ledger = read(out + "ledger", r.ledger),
  table = read(out + "countries", r.countries);
const byId = new Set(
  Object.keys(read(docs + "3-north-america-caribbean-replay").byId),
);
assert.deepEqual(new Set(table.map((a) => a[1])), byId);
const lines = [
  "state,first,last,theories,owner,parts,overview,views,changedFrames,stripFlags",
];
const key = (v, i) => v + "-" + i;
const changed = new Set(cmp.filter((a) => a[4]).map(([v, i]) => key(v, i)));
const strip = new Set(ledger.filter((a) => a[3]).map(([v, i]) => key(v, i)));
for (const { v, start, end, choices, digest: hash } of idx) {
  const plan = read(out + v, hash);
  for (const [id, overview] of plan.countries) {
    const parts = table.filter(([n, k]) => n === v && k === id);
    assert(parts.length);
    const cameras = new Set(
      parts.flatMap((a) => [a[4], a[5], ...a[6], ...a[7]]),
    );
    assert(cameras.has(overview));
    const count = (set) =>
      [...cameras].filter((i) => set.has(key(v, i))).length;
    lines.push(
      [
        v,
        start,
        end,
        choices.join("|"),
        id,
        parts.length,
        overview,
        cameras.size,
        count(changed),
        count(strip),
      ].join(),
    );
  }
}
assert.equal(lines.length, data.countries + 1);
writeFileSync(docs + "america-1000-views.csv", lines.join("\n") + "\n");
const groups = Array.from(
  new Set(data.contacts.map((a) => a.slice(1, 3).join())),
).map((point) => {
  const contacts = data.contacts.filter((a) => a.slice(1, 3).join() === point);
  const counts = [0, 0, 0, 0];
  for (const item of contacts) {
    assert.equal(item[3].length, 3);
    counts[item[3].filter((a) => a[1] > 0).length]++;
  }
  return { point, count: contacts.length, counts };
});
assert.equal(groups.length, 30);
const result = {
  index: r.index,
  pixels: digest(readFileSync(out + "pixels.json")),
  samples: data.samples,
  countries: data.countries,
  groups,
  changed: data.changed.length,
  outside: data.outside.length,
  years: read(out + "years", r.years).length,
  neutral: strip.size,
  exposures: r.report.reduce((n, s) => n + s.exposures, 0),
};
writeFileSync(
  docs + "america-1000-pixels.json",
  await format(JSON.stringify(result), { parser: "json" }),
);
for (const [v, y, x] of [
  [293, 51.59, -55.53],
  [308, 18.75, -95.75],
  [332, 61.3, -48.38],
  [350, 20.43, -86.88],
  [351, 20.43, -86.88],
  [361, 20.43, -86.88],
  [361, 45.49, -73.68],
  [361, 18.47, -69.9],
]) {
  const i = data.contacts.find(
    (a) => a[0] === v && a[1] === y && a[2] === x,
  )[3][1][0];
  const pair = cmp.find((a) => a[0] === v && a[1] === i);
  for (const mode of idx.find((t) => t.v === v).changed
    ? ["old", "new"]
    : ["new"]) {
    const name = v + "-" + mode + "-" + i + ".jpg",
      src = out + r.index + "/" + name;
    assert.equal(digest(readFileSync(src)), pair[mode === "old" ? 2 : 3]);
    copyFileSync(src, docs + "america-1000-" + name);
  }
}
