import { strict as assert } from "node:assert";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
const docs = "docs/review/boundaries/",
  root = "coverage/boundaries/",
  name = "1-east-asia";
function read(path: string, digest?: string) {
  const raw = readFileSync(path + ".json", "utf8");
  if (digest)
    assert.equal(createHash("sha256").update(raw).digest("hex"), digest);
  return JSON.parse(raw);
}
const changes = [
  "v,window,oldIds,newIds,oldFilled,newFilled,oldExposed,newExposed,oldWater,newWater",
];
function load(prefix: string) {
  const { observations, ledger, catalog, ...metadata } = read(
    docs + prefix + name,
  );
  const dir = root + prefix + name + "/";
  const { windows } = read(dir + "catalog", catalog);
  const states = read(dir + "states", ledger);
  const data = observations.map(({ digest }: { digest: string }, i: number) =>
    read(dir + i, digest),
  );
  return { metadata, catalog, windows, states, data };
}
const a = load("pre-theory/"),
  b = load("pre-dongshan/");
assert.deepEqual(a.metadata, b.metadata);
assert.equal(a.catalog, b.catalog);
assert.deepEqual(a.states, b.states);
let equal = 0,
  oldExposure = 0,
  newExposure = 0;
const changed = [];
for (const { v, choices, observation: i } of a.states) {
  const x = a.data[i],
    y = b.data[i];
  assert.equal(x.results.length, a.windows.length);
  assert.equal(y.results.length, a.windows.length);
  if (choices.includes("goguryeo-south-han")) {
    changed.push(v);
    const peer = b.states.find((s: { v: number }) => s.v === v - 1);
    assert.deepEqual(peer.choices, ["goguryeo-south-bay"]);
    const other = b.data[peer.observation];
    const local = a.windows.flatMap(([key]: [string], j: number) =>
      JSON.stringify(other.results[j]) === JSON.stringify(y.results[j])
        ? []
        : [key],
    );
    assert.deepEqual(local, [
      "4,253,73",
      "4,253,74",
      "4,254,73",
      "4,253,75",
      "1067",
      "1983",
      "5851",
    ]);
  } else assert.deepEqual(x, y);
  for (const [j, [k]] of a.windows.entries()) {
    const p = x.results[j],
      q = y.results[j];
    if (p.exposed > 0.001) oldExposure++;
    if (q.exposed > 0.001) newExposure++;
    if (JSON.stringify(p) === JSON.stringify(q)) {
      equal++;
      continue;
    }
    assert(choices.includes("goguryeo-south-han"));
    assert(q.duplicate < 0.001);
    if (k === "5673") {
      assert.deepEqual(p.ids, []);
      assert.deepEqual(q.ids, ["Q28428"]);
      assert(q.filled < 0.071 && q.unfilled > 0);
    } else assert.deepEqual(q.ids, p.ids);
    assert(q.filled >= p.filled - 1e-8);
    assert.deepEqual(q, b.data[i - 1].results[j]);
    changes.push(
      [
        v,
        '"' + k + '"',
        p.ids.join("|"),
        q.ids.join("|"),
        p.filled,
        q.filled,
        p.exposed,
        q.exposed,
        p.screen.water,
        q.screen.water,
      ].join(","),
    );
  }
}
assert.deepEqual(changed, [183, 185, 187]);
writeFileSync(docs + "east-ce-theory.csv", changes.join("\n") + "\n");
console.log({
  changed,
  equal,
  delta: changes.length - 1,
  oldExposure,
  newExposure,
});
