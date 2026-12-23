import fs from "node:fs";
import assert from "node:assert/strict";
import console from "node:console";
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
// Both approved omissions, by the years in which each one has a source row.
const omissions = [
  { id: "later-yan-altai-387", from: 387, to: 409 },
  { id: "west-franks-iceland-860", from: 860, to: 935 },
];
let inspected = 0,
  states = 0,
  years = 0;
for (let { file, start, end, choices } of fs
  .readFileSync("coverage/boundaries/inventory.jsonl", "utf8")
  .trim()
  .split("\n")
  .map(JSON.parse)) {
  const base = toPolities(get("base/" + file));
  inspected++;
  assert.deepEqual(
    base.flatMap((f) => omissionNote(f.properties, false)?.id ?? []),
    omissions.filter((o) => start >= o.from && end <= o.to).map((o) => o.id),
  );
  if (start < 387 || end > 409) continue;
  const rows = mergeYear(base, all, start, new Set(choices));
  const before = shoreFit(displayBorders(beforeOmissions(rows)), (x, y) =>
      isLand(atlas, x, y),
    ),
    source = before.map((f, i) => ({ ...f, properties: rows[i].properties })),
    after = applyOmissions(source, false);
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
    p = multi(target).at(-1);
  assert.equal(target.properties.id, "Q1534482");
  assert.deepEqual(
    multi(after[source.indexOf(target)]),
    multi(target).slice(0, -1),
  );
  assert(Math.abs(area([p]) - 66.09184438) < 1e-7);
  for (const f of after)
    for (const q of multi(f))
      if (overlaps(bounds([p]), bounds([q])))
        assert.equal(area(clip.intersection(p, q)), 0);
  states++;
  years += end - start + 1;
  if (start !== 387 && start !== 407) continue;
  for (const [col, data] of [before, after].entries()) {
    svg +=
      '<svg x="' +
      (6 + col * 398) +
      '" y="' +
      (6 + (start === 387 ? 0 : 232)) +
      '" width="390" height="226" overflow="hidden"><rect width="390" height="226" fill="#b4b8a3"/>';
    for (const f of data)
      for (const q of multi(f)) {
        if (!overlaps(bounds([q]), [80, 50, 86, 52])) continue;
        const path = q
          .map(
            (r) =>
              "M" +
              r
                .map(([x, y]) =>
                  [195 + (x - 83) * 105, 113 - (y - 50.98) * 167].join(),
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
assert.equal(states, 10);
assert.equal(years, 23);
assert.equal(inspected, 537);
console.log({ inspected, states, years });
fs.writeFileSync(
  "docs/review/boundaries/central-ce-yan.png",
  new Resvg(svg + "</svg>").render().asPng(),
);
