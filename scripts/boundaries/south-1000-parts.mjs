import { auditBudget } from "./budget.ts";
const pace = auditBudget();
import fs from "node:fs";
import { format } from "prettier";
import { toPolities } from "../../src/data/loader.ts";
const get = (f) => JSON.parse(fs.readFileSync(f)),
  inv = fs
    .readFileSync("coverage/boundaries/inventory.jsonl", "utf8")
    .trim()
    .split("\n")
    .map(JSON.parse),
  raw = get("data-raw/cliopatria/cliopatria.geojson").features;
const m = (f) =>
  f.geometry.type === "Polygon"
    ? [f.geometry.coordinates]
    : f.geometry.coordinates;
let table = new Map();
import clip from "polygon-clipping";
import { area, bounds } from "../remaining/measure.ts";
const info = [];
for (const [v, i, j, k, l, x] of get(
  "docs/review/boundaries/pre-south-1000/3-south-asia-islands.json",
).conflicts) {
  await pace();
  const [u, w] = [i, k].map((n) => inv[v].output[n][2][0]);
  const hit = clip.intersection(m(raw[u]), m(raw[w]));
  info.push([
    v,
    i,
    j,
    k,
    l,
    u,
    w,
    x,
    area(hit),
    hit.length ? bounds(hit) : null,
  ]);
  const b = inv[v],
    key = [u, w].join();
  if (table.has(key)) continue;
  let t = toPolities(get("public/data/base/" + b.file)),
    P = t.find((x) => x.properties.row === u),
    Q = t.find((x) => x.properties.row === w);
  let pts = [];
  for (let [f, g, s, d] of [
    [P, Q, u, w],
    [Q, P, w, u],
  ])
    for (let [x, y] of m(f).flat(2))
      for (let ring of m(g).flat())
        for (let n = 1; n < ring.length; n++) {
          let [a, b] = ring[n - 1],
            [c, e] = ring[n],
            dx = c - a,
            dy = e - b,
            k = ((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy);
          if (
            k > 1e-8 &&
            k < 1 - 1e-8 &&
            Math.hypot(a + k * dx - x, b + k * dy - y) < 1e-6
          ) {
            let closest = (id, x, y) =>
              m(raw[id])
                .flat(2)
                .filter(([a, b]) => Math.hypot(a - x, b - y) < 1e-6)
                .sort(
                  ([a, b], [c, d]) =>
                    Math.hypot(a - x, b - y) - Math.hypot(c - x, d - y),
                )[0] || [];
            let [A, B] = closest(d, a, b),
              [C, D] = closest(d, c, e),
              [X, Y] = closest(s, x, y);
            let dist =
              Math.abs((X - A) * (D - B) - (Y - B) * (C - A)) /
              Math.hypot(C - A, D - B);
            if (!(dist < 1e-14)) continue;
            const onSegment = (X - A) * (X - C) + (Y - B) * (Y - D) < 0;
            if (
              !onSegment ||
              !m(raw[d])
                .flat()
                .some((r) =>
                  r.some(([x1, y1], i) => {
                    if (!i) return false;
                    const [x0, y0] = r[i - 1];
                    return (
                      (x0 === A && y0 === B && x1 === C && y1 === D) ||
                      (x0 === C && y0 === D && x1 === A && y1 === B)
                    );
                  }),
                )
            )
              throw Error("Missing original edge " + [s, d, x, y]);
            pts.push([s, d, x, y]);
          }
        }
  table.set(key, pts);
}
const nodes = [
  ...new Map([...table.values()].flat().map((p) => [p.join(), p])).values(),
];
import console from "node:console";
console.log(nodes.length, new Set(nodes.map((p) => p.join())).size);
fs.writeFileSync(
  "docs/review/boundaries/south-1000-raw.json",
  await format(JSON.stringify(info), { parser: "json" }),
);
fs.writeFileSync(
  "docs/review/boundaries/south-1000-parts.json",
  await format(JSON.stringify(nodes), { parser: "json" }),
);
const previous = new Set(
  get("src/data/south-500-parts.json").map((p) => p.join()),
);
const additions = nodes.filter((p) => !previous.has(p.join()));
if (nodes.length !== 366 || additions.length !== 365)
  throw Error("Unexpected junction count");
fs.writeFileSync(
  "src/data/south-1000-parts.json",
  await format(JSON.stringify(additions), { parser: "json" }),
);
