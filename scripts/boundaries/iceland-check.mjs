import fs from "node:fs";
import assert from "node:assert/strict";
import console from "node:console";
import process from "node:process";
import { auditBudget } from "./budget.ts";
const pace = auditBudget();
const preview = process.argv.includes("--preview");
const ledger = [];
import { Resvg, initWasm } from "@resvg/resvg-wasm";
import clip from "polygon-clipping";
import { area, bounds, overlaps } from "../remaining/measure.ts";
import { toPolities } from "../../src/data/loader.ts";
import { mergeYear, runtimeOverlays } from "../../src/data/merge.ts";
import { shoreFit, isLand } from "../../src/globe/shore-fit.ts";
import { displayBorders } from "../../src/globe/border-display.ts";
import {
  applyOmissions,
  beforeOmissions,
  omissionNote,
} from "../../src/data/display-omissions.ts";
import { polityColor } from "../../src/globe/colors.ts";
await initWasm(fs.readFileSync("node_modules/@resvg/resvg-wasm/index_bg.wasm"));
const get = (f) => JSON.parse(fs.readFileSync("dist/data/" + f)),
  atlas = get("base/coast.json"),
  all = runtimeOverlays(get("overlay/east-asia.geojson").features, false);
const multi = (f) =>
  f.geometry.type === "Polygon"
    ? [f.geometry.coordinates]
    : f.geometry.coordinates;
let svg =
  '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="470"><rect width="800" height="470" fill="#0b1929"/>';
let inspected = 0,
  states = 0,
  years = 0;
for (let { file, start, end, choices } of fs
  .readFileSync("coverage/boundaries/inventory.jsonl", "utf8")
  .trim()
  .split("\n")
  .map(JSON.parse)) {
  if (start < 500 || start > 999) continue;
  await pace();
  const base = toPolities(get("base/" + file));
  inspected++;
  const expected = start >= 860 && end <= 935;
  assert.equal(
    base.filter((f) => omissionNote(f.properties, preview)).length,
    expected ? 1 : 0,
  );
  if (!expected) continue;
  const rows = mergeYear(base, all, start, new Set(choices));
  const before = shoreFit(displayBorders(beforeOmissions(rows)), (x, y) =>
      isLand(atlas, x, y),
    ),
    source = before.map((f, i) => ({ ...f, properties: rows[i].properties })),
    after = applyOmissions(source, preview);
  if (!preview)
    for (const year of new Set([start, end])) {
      const release = mergeYear(base, all, year, new Set(choices));
      assert.deepEqual(
        shoreFit(displayBorders(release), (x, y) => isLand(atlas, x, y)),
        after,
      );
    }
  const changed = source.filter((f, i) => f !== after[i]);
  assert.equal(changed.length, 1);
  const target = changed[0],
    n = start < 875 ? 4 : 3;
  assert.equal(target.properties.id, "Q46370");
  assert.deepEqual(
    multi(after[source.indexOf(target)]),
    multi(target).slice(0, -n),
  );
  const removed = multi(target).slice(-n);
  for (const p of removed) {
    const [x, y, e, t] = bounds([p]);
    assert(x > -25 && e < -14 && y > 64 && t < 67);
    for (const f of after)
      for (const q of multi(f))
        if (overlaps(bounds([p]), bounds([q])))
          assert.equal(area(clip.intersection(p, q)), 0);
  }
  ledger.push([start, end, target.properties.row, n, area(removed)]);
  states++;
  years += end - start + 1;
  if (start !== 860 && start !== 926) continue;
  for (const [col, data] of [before, after].entries()) {
    svg +=
      '<svg x="' +
      (6 + col * 398) +
      '" y="' +
      (6 + (start === 860 ? 0 : 232)) +
      '" width="390" height="226" overflow="hidden"><rect width="390" height="226" fill="#b4b8a3"/>';
    for (const f of data)
      for (const q of multi(f)) {
        if (!overlaps(bounds([q]), [-25, 63, -14, 67])) continue;
        const path = q
          .map(
            (r) =>
              "M" +
              r
                .map(([x, y]) =>
                  [195 + (x + 19.5) * 34, 113 - (y - 65.2) * 64].join(),
                )
                .join("L") +
              "Z",
          )
          .join("");
        svg +=
          '<path fill="' +
          polityColor(f.properties.id) +
          '" d="' +
          path +
          '" fill-rule="evenodd" stroke="#223648" stroke-width="1"/>';
      }
    svg += "</svg>";
  }
}
assert.equal(states, 20);
assert.equal(years, 76);
assert.equal(inspected, 105);
console.log({ inspected, states, years });
fs.writeFileSync(
  "docs/review/boundaries/europe-500-iceland.png",
  new Resvg(svg + "</svg>").render().asPng(),
);

fs.writeFileSync(
  "docs/review/boundaries/europe-500-iceland.csv",
  "start,end,row,parts,areaKm2\n" +
    ledger.map((l) => l.join()).join("\n") +
    "\n",
);
