import process from "node:process";
import fs from "node:fs";
import { format } from "prettier";
import { toPolities } from "../../src/data/loader.ts";
const later = process.argv.includes("--east-1000");
const east = process.argv.includes("--east-500");
const get = (f) => JSON.parse(fs.readFileSync(f)),
  r = get(
    later
      ? "docs/review/boundaries/east-1000-pre-nodes.json"
      : east
        ? "docs/review/boundaries/east-500-pre-nodes.json"
        : "docs/review/boundaries/south-ce-pre-nodes.json",
  ),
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
for (let [v, i, , k] of r.conflicts) {
  let b = inv[v],
    u = b.output[i][2][0],
    w = b.output[k][2][0],
    key = [u, w].sort().join();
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
const nodes = [...table.values()].flat();
if (
  nodes.length !== (later ? 5 : east ? 114 : 52) ||
  new Set(nodes.map((p) => p.join())).size !== nodes.length
)
  throw Error(
    "Unexpected source junctions " +
      JSON.stringify([...table].map(([k, a]) => [k, a.length, a[0]])),
  );
fs.writeFileSync(
  later
    ? "src/data/east-1000-nodes.json"
    : east
      ? "src/data/east-500-nodes.json"
      : "src/data/south-nodes.json",
  await format(JSON.stringify(nodes), { parser: "json" }),
);
