import assert from "node:assert/strict";
import fs from "node:fs";
import clip from "polygon-clipping";
import { toPolities } from "../../src/data/loader.ts";
import { mergeYear, runtimeOverlays } from "../../src/data/merge.ts";
import { area, bounds, overlaps } from "../remaining/measure.ts";
const get = (p) => JSON.parse(fs.readFileSync("public/data/" + p));
const overlays = runtimeOverlays(
  get("overlay/east-asia.geojson").features,
  false,
);
const rules = [];
let coast;
for (const [name, index, file] of [
  ["lantau", 1371, "east-asia"],
  ["dongshan", 1438, "dongshan"],
]) {
  const template = JSON.parse(
    fs.readFileSync("data-src/" + file + "-islands.json"),
  );
  coast = template.coast;
  const base = template.rules.find((r) => r.index === index);
  const mask = [base.ring];
  const rows = [];
  for (const [v, s] of fs
    .readFileSync("coverage/boundaries/inventory.jsonl", "utf8")
    .trim()
    .split("\n")
    .map(JSON.parse)
    .entries()) {
    if (s.start < 500 || s.start > 999) continue;
    const features = mergeYear(
      toPolities(get("base/" + s.file)),
      overlays,
      s.start,
      new Set(s.choices),
    );
    const hits = [];
    for (const { properties: p, geometry: g } of features)
      for (const [i, part] of (g.type === "Polygon"
        ? [g.coordinates]
        : g.coordinates
      ).entries()) {
        if (!overlaps(bounds([mask]), bounds([part]))) continue;
        const hit = clip.intersection(mask, part);
        if (hit.length)
          hits.push([p.id, p.row, i, area(clip.difference(mask, part))]);
      }
    rows.push([v, s.start, s.end, hits]);
  }
  fs.writeFileSync(
    "coverage/boundaries/2-east-asia/" + name + ".json",
    JSON.stringify(rows),
  );

  assert.equal(rows.length, 105);
  rules.push(
    ...[
      ["qi", 500, 500],
      ["liang", 510, 545],
      ["chen", 561, 586],
      ["sui", 592, 616],
      ["tang", 626, 675],
      ["tang", 676, 899],
      index === 1371 ? ["southern-han", 922, 969] : ["min", 911, 935],
      ["song", 980, 999],
    ].map(([key, start, end]) => {
      const active = rows.filter(([, s, e]) => s <= end && e >= start);
      assert.equal(active[0][1], start);
      assert.equal(active.at(-1)[2], end);
      const owner = active[0][3][0][0],
        parts = {};
      for (const [, s, e, hits] of active) {
        assert(s >= start && e <= end);
        assert.equal(hits.length, 1);
        const [id, row, j, gap] = hits[0];
        assert.equal(id, owner);
        assert(
          Math.abs(
            gap -
              (index === 1438
                ? 171.975774
                : s >= 880 && s <= 883
                  ? 119.028819
                  : 121.916365),
          ) < 1e-6,
        );
        if (Object.hasOwn(parts, row)) assert.equal(parts[row], j);
        parts[row] = j;
      }
      return {
        ...base,
        id: key + "-" + start + "-" + name,
        start,
        end,
        owner,
        parts,
        reviewed: false,
        confidence: 1,
        source:
          index === 1371
            ? "https://web1.hkchronicles.org.hk/%E9%A6%99%E6%B8%AF%E5%BF%97/%E2%BC%A4%E4%BA%8B%E8%A8%98/%E5%8F%A4%E4%BB%A3%E9%A6%99%E6%B8%AF%E7%9A%84%E9%B9%BD"
            : start >= 911
              ? "https://mzt.fujian.gov.cn/gk/wpldq/202512/t20251205_7043153.htm"
              : "https://www.xzqh.org/html/show/fj/9498.html",
      };
    }),
  );
}
fs.writeFileSync(
  "docs/review/boundaries/southern-medieval-draft.json",
  JSON.stringify({ coast, rules }),
);
