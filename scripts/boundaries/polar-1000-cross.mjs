import assert from "node:assert/strict";
import console from "node:console";
import { get, docs, root } from "./regional-views.ts";
const report = (name) => get(docs + "3-" + name + "-islands.json");
const rows = (name) =>
  get(root + "3-" + name + "/islands.json", report(name).records);
const p = rows("polar-remote");
for (const n of [
  "north-america-caribbean-replay",
  "europe",
  "central-north-asia",
]) {
  const q = rows(n),
    ids = new Set(q.map((r) => r[1])),
    shared = new Set(p.filter((r) => ids.has(r[1])).map((r) => r[1]));
  const key = (r) => r.slice(0, 2).join();
  const m = new Map(q.map((r) => [key(r), r]));
  const a = p.filter((r) => shared.has(r[1]));
  assert.equal(a.length, 69 * shared.size);
  for (const r of a) assert.deepEqual(r, m.get(key(r)));
  if (n.startsWith("north")) assert(shared.has(32));
  console.log(n, shared.size, a.length);
}
assert.deepEqual(
  report("polar-remote").suppressed,
  report("europe").suppressed.filter((r) => r[2] === "Q62623"),
);
