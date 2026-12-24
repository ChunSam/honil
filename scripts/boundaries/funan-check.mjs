import fs from "node:fs";
import assert from "node:assert/strict";
import clip from "polygon-clipping";
import { Resvg, initWasm } from "@resvg/resvg-wasm";
import { area, bounds } from "../remaining/measure.ts";
import { toPolities } from "../../src/data/loader.ts";
import { withoutSea500, markDisplayCuts } from "../../src/data/display-cuts.ts";
import { firstCrossing } from "../../src/globe/ring-check.ts";
import { displayBorders } from "../../src/globe/border-display.ts";
import { shoreFit, isLand } from "../../src/globe/shore-fit.ts";
import { mergeYear, runtimeOverlays } from "../../src/data/merge.ts";
import { format } from "prettier";
const d = "docs/review/boundaries/",
  get = (f) => JSON.parse(fs.readFileSync(f));
const inv = fs
  .readFileSync("coverage/boundaries/inventory.jsonl", "utf8")
  .trim()
  .split("\n")
  .map(JSON.parse);
const raw = get("data-raw/cliopatria/cliopatria.geojson").features;
const atlas = get("public/data/base/coast.json"),
  all = runtimeOverlays(
    get("public/data/overlay/east-asia.geojson").features,
    false,
  );
const show = (rows) =>
  shoreFit(displayBorders(rows), (x, y) => isLand(atlas, x, y));
const parts = (f) =>
  f.geometry.type === "Polygon"
    ? [f.geometry.coordinates]
    : f.geometry.coordinates;
const summary = [];
const conflicts = get(d + "sea-500-pre-nodes.json").conflicts;
for (const v of new Set([
  ...conflicts.map((r) => r[0]),
  inv.findIndex((s) => s.start === 800),
])) {
  const { file, start, end, choices } = inv[v];
  const rows = mergeYear(
    toPolities(get("public/data/base/" + file)),
    all,
    start,
    new Set(choices),
  );
  const old = show(withoutSea500(rows)),
    next = show(markDisplayCuts(rows, start, true));
  if (start === 800) {
    assert.deepEqual(
      clip.intersection(
        ...[2855, 2866].map((id) =>
          parts(next.find((f) => f.properties.row === id)),
        ),
      ),
      [],
    );
    continue;
  }
  for (const [, i, j, k, l, size] of conflicts.filter((r) => r[0] === v)) {
    const ids = [i, k].map((t) => rows[t].properties.row);
    const orig = area(
      clip.intersection(...ids.map((id) => raw[id].geometry.coordinates)),
    );
    const hit = clip.intersection(parts(old[i])[j], parts(old[k])[l]);
    assert(Math.abs(area(hit) - size) < 1e-8);
    assert.deepEqual(
      clip.intersection(parts(next[i])[j], parts(next[k])[l]),
      [],
    );
    const cut = ids.includes(1959) && ids.includes(1976);
    if (cut) assert(Math.abs(orig - 2.27707) < 0.00001);
    else assert(orig < 1e-8);
    for (const t of [i, k])
      for (const p of parts(next[t]))
        for (const r of p) assert(!firstCrossing(r));
    summary.push([v, start, end, ...ids, orig, size, bounds(hit)]);
    if (cut) {
      const live = show(
        rows.map((f) =>
          [1959, 1976].includes(f.properties.row)
            ? { ...f, properties: { ...f.properties } }
            : f,
        ),
      );
      const pair = [parts(live[i]), parts(live[k])];
      const aligned = clip.intersection(...pair);
      assert(Math.abs(area(aligned) - area(hit)) < 0.003);
      const mask = clip.union(...pair),
        result = clip.union(parts(next[i]), parts(next[k]));
      assert(area(clip.xor(mask, result)) < 1e-7);
      if (v === 198) {
        const path = (a, color) =>
          '<path fill="' +
          color +
          '" d="' +
          a
            .flat()
            .map((r) => "M" + r.map((pt) => pt.join()).join("L") + "Z")
            .join("") +
          '"/>';
        const svg =
          '<svg xmlns="http://www.w3.org/2000/svg" width="720" height="720">' +
          aligned
            .filter((p) => area([p]) > 0.01)
            .map((p, j) => {
              const score = ([x, y]) =>
                Math.max(
                  ...pair.map((poly) =>
                    Math.min(
                      ...poly.flat().flatMap((r) =>
                        r.slice(1).map(([u, v], i) => {
                          const [l, m] = r[i],
                            dx = u - l,
                            dy = v - m,
                            t = Math.min(
                              1,
                              Math.max(
                                0,
                                ((x - l) * dx + (y - m) * dy) /
                                  (dx ** 2 + dy ** 2) || 0,
                              ),
                            );
                          return Math.hypot(x - l - t * dx, y - m - t * dy);
                        }),
                      ),
                    ),
                  ),
                );
              const [a, b] = p[0]
                  .slice()
                  .sort((a, b) => score(b) - score(a))[0],
                c = a,
                e = b,
                w = 0.012;
              return [pair, [parts(next[i]), parts(next[k])]]
                .map(
                  ([x, y], t) =>
                    '<svg x="' +
                    360 * t +
                    '" y="' +
                    240 * j +
                    '" width="360" height="240" viewBox="' +
                    [
                      (a + c - w) / 2,
                      (-b - e) / 2 - w / 3,
                      w,
                      (w * 2) / 3,
                    ].join(" ") +
                    '"><g transform="scale(1,-1)">' +
                    path(y, "#eda85d") +
                    path(x, "#6cadc8") +
                    (t ? "" : path([p], "#bf2464")) +
                    "</g></svg>",
                )
                .join("");
            })
            .join("") +
          "</svg>";
        await initWasm(
          fs.readFileSync("node_modules/@resvg/resvg-wasm/index_bg.wasm"),
        );
        fs.writeFileSync(
          d + "funan-preview.png",
          new Resvg(svg).render().asPng(),
        );
      }
    }
  }
}
assert.equal(summary.length, 41);
fs.writeFileSync(
  d + "funan-measures.json",
  await format(JSON.stringify(summary), { parser: "json" }),
);
