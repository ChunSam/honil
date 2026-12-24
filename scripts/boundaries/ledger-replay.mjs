import fs from "node:fs";
import assert from "node:assert/strict";
import { regionalLedger } from "./regional-ledger.ts";
const d = "docs/review/boundaries/",
  out = d + "ledger-replay/";
fs.mkdirSync(out, { recursive: true });
const summary = ["batch,total,local,adjacent,changedOwnerRows"];
for (const file of fs.readdirSync(d).sort()) {
  if (!/^[0-3]-[a-z-]+\.json$/.test(file)) continue;
  const a = JSON.parse(fs.readFileSync(d + file));
  if (!a.expected || !a.ledger || !a.byId || !a.observations || !a.catalog)
    continue;
  const name = file.slice(0, -5);
  if (
    a.expected.era === 3 &&
    ![
      "east-asia",
      "southeast-asia",
      "south-asia",
      "central-north-asia",
    ].includes(a.expected.zone)
  )
    continue;
  const counts = await regionalLedger(name, out);
  const old = d + (name === "1-east-asia" ? "east-ce" : name) + "-coast.csv";
  let changes = "no-prior-csv";
  if (fs.existsSync(old)) {
    const read = (p) =>
      new Map(
        fs
          .readFileSync(p, "utf8")
          .trim()
          .split("\n")
          .slice(1)
          .map((s) => [s.split(",")[0], s]),
      );
    const x = read(old),
      y = read(out + name + "-coast.csv");
    assert.deepEqual(new Set(x.keys()), new Set(y.keys()));
    changes = [...y].filter(([k, v]) => x.get(k) !== v).length;
  }
  summary.push([name, ...counts, changes].join(","));
}
assert.equal(summary.filter((s) => s.includes("-replay,")).length, 3);
assert.equal(summary.length, 32);
fs.writeFileSync(out + "summary.csv", summary.join("\n") + "\n");
