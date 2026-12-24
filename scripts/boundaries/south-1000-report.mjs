import { strict as assert } from "node:assert";
import { readFileSync, writeFileSync, copyFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { format } from "prettier";
const docs = "docs/review/boundaries/",
  out = "coverage/boundaries/3-south-asia/screens/";
const digest = (raw) => createHash("sha256").update(raw).digest("hex");
const read = (name, hash) => {
  const b = readFileSync(name + ".json");
  if (hash) assert.equal(digest(b), hash);
  return JSON.parse(b);
};
const r = read(docs + "3-south-asia-views"),
  idx = read(out + "index", r.index);
const data = read(out + "pixels"),
  cmp = read(out + "comparisons", r.comparisons);
assert.equal(data.index, r.index);
const ledger = read(out + "ledger", r.ledger),
  table = read(out + "countries", r.countries);
const byId = new Set(Object.keys(read(docs + "3-south-asia").byId));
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
writeFileSync(docs + "south-1000-views.csv", lines.join("\n") + "\n");
const groups = [true, false].map((island) => {
  const list = data.contacts.filter(
    (a) =>
      ((a[1] === 9.55 && a[2] === 80.2) ||
        (a[1] === 6.49 && a[2] === 81.66) ||
        (a[1] === 8.21 && a[2] === 79.74)) === island,
  );
  const counts = [0, 0, 0, 0];
  for (const item of list) {
    assert.equal(item[3].length, 3);
    counts[item[3].filter((a) => a[1] > 0).length]++;
  }
  return { island, count: list.length, counts };
});
assert.deepEqual(
  groups.map((g) => g.count),
  [15, 757],
);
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
  docs + "south-1000-pixels.json",
  await format(JSON.stringify(result), { parser: "json" }),
);
for (const [v, lat, lon] of [
  [317, 23.825, 68.71],
  [318, 23.825, 68.71],
  [304, 6.49, 81.66],
  [313, 8.21, 79.74],
  [323, 10.6, 78.54],
  [324, 12.01, 75.33],
  [293, 25.16, 78.9],
  [309, 22.236, 85.31],
]) {
  const [, , , views] = data.contacts
    .filter((a) => a[0] === v)
    .sort(
      (a, b) =>
        Math.hypot(a[1] - lat, a[2] - lon) - Math.hypot(b[1] - lat, b[2] - lon),
    )[0];
  const i = views[1][0];
  const pair = cmp.find((a) => a[0] === v && a[1] === i);
  for (const mode of ["old", "new"]) {
    const name = v + "-" + mode + "-" + i + ".jpg",
      src = out + r.index + "/" + name;
    assert.equal(digest(readFileSync(src)), pair[mode === "old" ? 2 : 3]);
    copyFileSync(src, docs + "south-1000-" + name);
  }
}
