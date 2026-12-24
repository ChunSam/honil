import { strict as assert } from "node:assert";
import { readFileSync, writeFileSync } from "node:fs";
import { format } from "prettier";
import jpeg from "jpeg-js";
import { get, hash, docs, root } from "./regional-views.ts";
import { nearWest } from "./west-camera.ts";
import { difference } from "./verify-views.ts";
const folder = root + "0-west-asia/screens/";
const inputs = readFileSync(folder + "index.json", "utf8"),
  index = hash(inputs),
  plans = JSON.parse(inputs);
const results = [];
for (const region of ["", "0-southeast-asia", "0-south-asia"]) {
  const base = root + (region ? region + "/" : "") + "screens/";
  const report = get(docs + (region ? region + "-" : "") + "views.json");
  const ledger = get(base + "ledger.json", report.ledger);
  const rows = [];
  for (const { v, frames } of get(base + "index.json", report.index)) {
    if (!plans[v]?.changed) continue;
    assert.equal(plans[v].v, v);
    for (const [i, f] of frames.entries()) {
      if (!nearWest(f, v)) continue;
      const j = plans[v].frames.findIndex(
        (p: number[]) => p.join() === f.join(),
      );
      assert(j >= 0);
      const source = readFileSync(
        base +
          (region ? report.index : "stable") +
          "/" +
          v +
          "-new-" +
          i +
          ".jpg",
      );
      assert.equal(
        hash(source),
        ledger.find(([s, k]: number[]) => s === v && k === i)[region ? 2 : 3],
      );
      const pixels = jpeg.decode(source).data;
      const delta = ["old", "new"].map((mode) =>
        difference(
          pixels,
          jpeg.decode(
            readFileSync(
              folder + index + "/" + v + "-" + mode + "-" + j + ".jpg",
            ),
          ).data,
        ),
      );
      rows.push([v, i, j, ...delta]);
    }
  }
  results.push({ region: region || "0-east-asia", rows });
  console.log(
    region,
    rows.length,
    rows.filter((a) => a[3] || a[4]).slice(0, 8),
  );
}
assert.deepEqual(
  results.map((r) => r.rows.length),
  [0, 0, 59],
);
writeFileSync(
  docs + "west-regression.json",
  await format(JSON.stringify({ index, results }), { parser: "json" }),
);
