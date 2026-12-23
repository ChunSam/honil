import { deepStrictEqual, ok } from "node:assert/strict";
import { readFileSync } from "node:fs";
import type { MultiPolygon, Polygon } from "geojson";
import {
  partitionEpochs,
  restoreSwappedNames,
  selectPolities,
} from "./build-epochs.ts";
import { toPolities, type PolityTopology } from "../src/data/loader.ts";

// Compare the complete boundary on the export grid, independent of ring
// orientation, starting vertex or ordering. A path traversed in both directions
// contributes no area. Only allow its removal when the two directions cancel.
function edges(
  g: Polygon | MultiPolygon,
  transform: NonNullable<PolityTopology["transform"]>,
) {
  const { scale, translate } = transform;
  const counts = new Map<string, { total: number; net: number }>();
  let points = 0;
  for (const ring of g.type === "Polygon"
    ? g.coordinates
    : g.coordinates.flat()) {
    deepStrictEqual(ring[0], ring.at(-1));
    points += ring.length;
    let previous = "";
    for (const [x, y] of ring) {
      const next =
        Math.round((x - translate[0]) / scale[0]) +
        "," +
        Math.round((y - translate[1]) / scale[1]);
      if (previous && previous !== next) {
        const forward = previous < next;
        const k = forward ? previous + ":" + next : next + ":" + previous;
        const count = counts.get(k) ?? { total: 0, net: 0 };
        count.total++;
        count.net += forward ? 1 : -1;
        counts.set(k, count);
      }
      previous = next;
    }
  }
  return { counts, points };
}

const raw = selectPolities(
  restoreSwappedNames(
    JSON.parse(readFileSync("data-raw/cliopatria/cliopatria.geojson", "utf8"))
      .features,
  ),
);
const source = new Map(raw.map((f) => [f.properties.row, f]));
const active = [...partitionEpochs(raw.map(({ properties }) => properties))];
const base = "public/data/base/";
deepStrictEqual(
  JSON.parse(readFileSync(base + "epochs.json", "utf8")),
  active.map(({ start, end, file }) => ({ start, end, file })),
);
const rows = new Map<number, string>(),
  ids = new Set<string>();
let vertices = 0,
  original = 0,
  bytes = 0,
  omitted = 0,
  instances = 0;
for (const epoch of active) {
  const buffer = readFileSync(base + epoch.file);
  bytes += buffer.length;
  const topology: PolityTopology = JSON.parse(buffer.toString());
  const grid = topology.transform!;
  ok(grid.scale.every((s) => s > 0 && s <= 0.000001));
  const features = toPolities(topology);
  deepStrictEqual(
    features.map((f) => f.properties.row),
    epoch.active.map((r) => r.row),
  );
  for (const { geometry, properties: p } of features) {
    instances++;
    const row = p.row!;
    const encoded = JSON.stringify(geometry);
    if (rows.has(row)) {
      ok(
        rows.get(row) === encoded,
        "Changed geometry for row " + row + " in " + epoch.file,
      );
      continue;
    }
    rows.set(row, encoded);
    ids.add(p.id);
    const input = edges(source.get(row)!.geometry, grid),
      output = edges(geometry, grid);
    original += input.points;
    vertices += output.points;
    for (const [k, count] of output.counts) {
      ok(
        input.counts.get(k)?.total === count.total,
        "Altered boundary " + row + " at " + k,
      );
      input.counts.delete(k);
    }
    for (const [k, count] of input.counts) {
      ok(count.net === 0, "Lost boundary " + row + " at " + k);
      omitted += count.total;
    }
  }
}
ok(bytes / active.length <= 300000, "Mean epoch exceeds 300 KB");
console.log({
  epochs: active.length,
  instances,
  rows: rows.size,
  ids: ids.size,
  original,
  vertices,
  omitted,
  meanBytes: bytes / active.length,
});
