import fs from "node:fs";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { format } from "prettier";
import clip from "polygon-clipping";
import { detailedLand } from "../build-land.ts";
import { toPolities } from "../../src/data/loader.ts";
import { area } from "../remaining/measure.ts";
import { auditBudget } from "./budget.ts";
import study from "../../data-src/medieval-europe-islands.json" with { type: "json" };
const pace = auditBudget();
const land = (await detailedLand()).features.flatMap((f) =>
  f.geometry.type === "Polygon"
    ? [f.geometry.coordinates]
    : f.geometry.coordinates,
);
const inventory = fs
  .readFileSync("coverage/boundaries/inventory.jsonl", "utf8")
  .trim()
  .split("\n")
  .map(JSON.parse);
const rules = [];
for (const index of [903, 899]) {
  const [ring] = land[index];
  assert.equal(land[index].length, 1);
  const sha256 = createHash("sha256")
    .update(JSON.stringify(ring))
    .digest("hex");
  for (const r of study.rules.filter(
    (r) => r.index === 3698 && (index === 903 || r.start >= 911),
  )) {
    const parts = {};
    for (const { file, start, end } of inventory.filter(
      (s) => s.start >= r.start && s.end <= r.end,
    )) {
      await pace();
      const rows = toPolities(
        JSON.parse(fs.readFileSync("public/data/base/" + file)),
      );
      const f = rows.find((f) => f.properties.id === r.owner);
      const row = f.properties.row;
      assert(Object.hasOwn(r.parts, row));
      assert.equal(f.geometry.type, "MultiPolygon");
      const hits = f.geometry.coordinates.flatMap((q, j) =>
        area(clip.intersection(q, [ring])) > 0 ? [j] : [],
      );
      assert.equal(hits.length, index === 903 ? 1 : 0);
      if (hits.length)
        assert(
          area(clip.intersection(f.geometry.coordinates[hits[0]], [ring])) >
            0.95 * area([[ring]]),
        );
      assert.equal(parts[row] ?? hits[0] ?? -1, hits[0] ?? -1);
      parts[row] = hits[0] ?? -1;
      assert(start <= end);
    }
    const id = (index === 903 ? "ibiza-" : "formentera-") + r.start;
    const source =
      index === 899
        ? "https://www.onomastica.cat/wp-content/uploads/Formentera.pdf#page=16"
        : r.start < 911
          ? "https://diposit.ub.edu/dspace/bitstream/2445/217765/7/1-s2.0-S2352409X24000105-main.pdf#page=2"
          : "https://blocs.uib.cat/cdsib/files/2019/07/Guia-Salam-al-catal%C3%A0-versi%C3%B3-Illes-Balears.pdf#page=5";
    rules.push({
      ...r,
      id,
      parts,
      source,
      index,
      ring,
      sha256,
      name_ko: index === 903 ? "이비사섬" : "포르멘테라섬",
      confidence: 1,
      reviewed: false,
    });
  }
}
fs.writeFileSync(
  "data-src/pityusic-islands.json",
  await format(JSON.stringify({ coast: study.coast, rules }), {
    parser: "json",
  }),
  { flag: "wx" },
);
