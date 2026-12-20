import fs from "node:fs";
import { format } from "prettier";
import clip from "polygon-clipping";
import { area, bounds } from "../remaining/measure.ts";
const raw = JSON.parse(
  fs.readFileSync("data-raw/cliopatria/cliopatria.geojson"),
).features;
const inv = fs
  .readFileSync("coverage/boundaries/inventory.jsonl", "utf8")
  .trim()
  .split("\n")
  .map(JSON.parse);
import assert from "node:assert/strict";
const data = [];
for (const v of [205, 262, 280, 281]) {
  const s = inv[v],
    ids = s.output
      .filter(([id]) =>
        v === 205
          ? ["Q17076645", "Q12448145"].includes(id)
          : ["Q5324", "Q5636647"].includes(id),
      )
      .flatMap((o) => o[2]);
  const run = (precision) =>
    clip
      .union(
        ...ids.map((i) =>
          JSON.parse(
            JSON.stringify(raw[i].geometry.coordinates, (_, v) =>
              typeof v === "number" ? +v.toFixed(precision) : v,
            ),
          ),
        ),
      )
      .flatMap((p) => p.slice(1))
      .map((r) => [area([[r]]), ...bounds([[r]])])
      .filter(
        ([a, x]) =>
          a > 0.000001 && (v === 205 ? x > 87 && x < 95 : x > 67 && x < 71),
      );
  const holes = run(10);
  const secondary = run(9);
  const sum = (xs) => xs.reduce((t, [a]) => t + a, 0);
  const drift = Math.abs(sum(holes) - sum(secondary));
  assert(Number.isFinite(drift));
  data.push({ v, ids, holes, secondary, drift });
}
fs.writeFileSync(
  "docs/review/boundaries/south-500-gaps.json",
  await format(JSON.stringify(data), { parser: "json" }),
);
