import console from "node:console";
import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import clip from "polygon-clipping";
import { area, bounds } from "../remaining/measure.ts";

const { features } = JSON.parse(
  readFileSync("data-raw/cliopatria/cliopatria.geojson", "utf8"),
);
const gaps = [1258, 1285].map((row) => {
  const union = clip.union(
    features[1248].geometry.coordinates,
    features[row].geometry.coordinates,
  );
  const holes = union
    .flatMap((p) => p.slice(1))
    .map((ring) => [area([[ring]]), ...bounds([[ring]])])
    .filter(([, west]) => west > 107 && west < 110);
  assert.equal(holes.length, 7);
  return holes;
});
assert.deepEqual(gaps[0], gaps[1]);
console.table(gaps[0]);
