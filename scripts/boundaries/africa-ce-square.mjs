import { readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
import { area } from "../remaining/measure.ts";
const raw = JSON.parse(
  readFileSync("data-raw/cliopatria/cliopatria.geojson"),
).features;
const rows = [];
for (const [i, { geometry: g, properties: p }] of raw.entries()) {
  const polys = g.type === "Polygon" ? [g.coordinates] : g.coordinates;
  for (const [j, poly] of polys.entries()) {
    const ring = poly[0];
    if (
      ring.length !== 5 ||
      !ring.every(([x, y]) => x > 2.5 && x < 2.65 && y > 34.4 && y < 34.51)
    )
      continue;
    assert.equal(poly.length, 1);
    assert.deepEqual(
      ring.slice(0, -1).sort(),
      raw[1009].geometry.coordinates[0][0].slice(0, -1).sort(),
    );
    let nearest = Infinity;
    // Approximate centre-to-edge distance in km, not a precision control.
    for (const [k, [line]] of polys.entries())
      if (j !== k)
        for (let t = 1; t < line.length; t++) {
          const [[x, y], [a, b]] = line
            .slice(t - 1, t + 1)
            .map(([u, v]) => [(u - 2.57) * 92, (v - 34.455) * 111]);
          const dx = a - x,
            dy = b - y;
          const f = Math.min(
            1,
            Math.max(0, -(dx * x + dy * y) / (dx * dx + dy * dy || 1)),
          );
          nearest = Math.min(nearest, Math.hypot(x + f * dx, y + f * dy));
        }
    rows.push([
      i,
      j,
      p.Wikidata,
      p.FromYear,
      p.ToYear,
      area([poly]).toFixed(4),
      nearest.toFixed(2),
    ]);
  }
}
assert.equal(rows.length, 117);
writeFileSync(
  "docs/review/boundaries/africa-ce-square.csv",
  "row,part,id,first,last,areaKm2,centreToOtherKm\n" +
    rows.map((r) => r.join()).join("\n") +
    "\n",
);
