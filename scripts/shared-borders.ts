import pins from "../data-src/border-vertices.json" with { type: "json" };
import type * as Topo from "topojson-specification";
import type { Polygon, MultiPolygon } from "geojson";

type Inserts = Map<string, number[][]>;
// Arc coordinates are absolute at the start, then delta encoded. Re-indexing
// and reversal remain the responsibility of the existing topology builder.
export function restoreArc(arc: Topo.Arc, inserts: Inserts): Topo.Arc {
  let [x, y] = arc[0];
  let result: Topo.Arc | undefined;
  for (let i = 1; i < arc.length; i++) {
    const [dx, dy] = arc[i],
      u = x + dx,
      v = y + dy;
    const points =
      inserts.get([x, y] + ":" + [u, v]) ??
      inserts
        .get([u, v] + ":" + [x, y])
        ?.slice()
        .reverse();
    if (points) {
      result ??= arc.slice(0, i);
      for (const [px, py] of points) {
        result.push([px - x, py - y]);
        x = px;
        y = py;
      }
      result.push([u - x, v - y]);
    } else result?.push(arc[i]);
    x = u;
    y = v;
  }
  return result ?? arc;
}

// Each pin is a source row, flattened ring index and two retained endpoints.
// Follow the original ring across its closing vertex when necessary.
export function restoreSharedBorders(
  topology: Topo.Topology,
  shapes: ((Topo.Polygon | Topo.MultiPolygon) & {
    properties: { row: number };
  })[],
  raw: { geometry: Polygon | MultiPolygon }[],
) {
  const { scale, translate } = topology.transform!;
  const quantize = (p: number[]) =>
    p.map((value, i) => Math.round((value - translate[i]) / scale[i]));
  const byRow = new Map<number, Inserts>();
  for (const [row, index, start, end] of pins) {
    const g = raw[row].geometry;
    const ring = (g.type === "Polygon" ? g.coordinates : g.coordinates.flat())[
      index
    ];
    const path = (
      start < end
        ? ring.slice(start, end + 1)
        : [...ring.slice(start, -1), ...ring.slice(0, end + 1)]
    ).map(quantize);
    const inserts = byRow.get(row) ?? new Map();
    inserts.set(path[0] + ":" + path.at(-1), path.slice(1, -1));
    byRow.set(row, inserts);
  }
  for (const shape of shapes) {
    const row = shape.properties.row;
    const inserts = byRow.get(row);
    if (!inserts) continue;
    let changes = 0;
    const patch = (ids: number[]) =>
      ids.map((id) => {
        const arc = topology.arcs[id < 0 ? ~id : id];
        const fixed = restoreArc(arc, inserts);
        if (fixed === arc) return id;
        changes += fixed.length - arc.length;
        // Never change a shared arc for an unpinned feature from another era.
        const next = topology.arcs.push(fixed) - 1;
        return id < 0 ? ~next : next;
      });
    if (shape.type === "Polygon") shape.arcs = shape.arcs.map(patch);
    else shape.arcs = shape.arcs.map((poly) => poly.map(patch));
    const expected = [...inserts.values()].reduce(
      (n, pts) => n + pts.length,
      0,
    );
    if (changes !== expected)
      throw Error(
        "Unmatched border pin " + row + " " + changes + "/" + expected,
      );
    byRow.delete(row);
  }
  if (byRow.size) throw Error("Missing source rows " + [...byRow.keys()]);
}
