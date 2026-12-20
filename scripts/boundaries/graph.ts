import { deepStrictEqual, ok } from "node:assert/strict";
import { orient2d } from "robust-predicates";
import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { frames } from "../remaining/export.ts";
import { restoreBorders } from "../../src/data/merge.ts";

type Parts = number[][][][][];
type Arc = [number[], number[]];
// A path address is the B01 output, component and ring index within a view.
// Signed references use the TopoJSON complement convention, including arc 0.
export function graph(parts: Parts) {
  const arcs: Arc[] = [];
  const lookup = new Map<string, number>();
  const paths = parts.map((multi) =>
    multi.map((poly) =>
      poly.map((ring) => {
        ok(ring.length >= 4);
        deepStrictEqual(ring[0], ring.at(-1));
        return ring.slice(1).map((b, i) => {
          const a = ring[i];
          const reverse = a[0] > b[0] || (a[0] === b[0] && a[1] > b[1]);
          const arc: Arc = reverse ? [b, a] : [a, b];
          const key = arc.join("|");
          let id = lookup.get(key);
          if (id === undefined) {
            id = arcs.push(arc) - 1;
            lookup.set(key, id);
          }
          return reverse ? ~id : id;
        });
      }),
    ),
  );
  return {
    arcs,
    paths,
    anchors: arcs.map(([a, b]) => [a.join(","), b.join(",")]),
  };
}
type Graph = ReturnType<typeof graph>;
export function trace(g: Graph) {
  return g.paths.map((m) =>
    m.map((poly) =>
      poly.map((ids) => {
        const out: number[][] = [];
        for (const id of ids) {
          const [a, b] = g.arcs[id < 0 ? ~id : id];
          const start = id < 0 ? b : a;
          if (out.length) deepStrictEqual(out.at(-1), start);
          else out.push(start);
          out.push(id < 0 ? a : b);
        }
        return out;
      }),
    ),
  );
}
const turn = (a: number[], b: number[], c: number[]) =>
  orient2d(a[0], a[1], b[0], b[1], c[0], c[1]);
function crosses(r: number[][]) {
  const edges = r
    .slice(1)
    .map((b, i) => ({
      a: r[i],
      b,
      left: Math.min(b[0], r[i][0]),
      right: Math.max(b[0], r[i][0]),
    }))
    .sort((a, b) => a.left - b.left);
  for (let i = 0; i < edges.length; i++) {
    const { a, b, right } = edges[i];
    for (let j = i + 1; j < edges.length && edges[j].left <= right; j++) {
      const { a: c, b: d } = edges[j];
      if (
        turn(a, b, c) * turn(a, b, d) < 0 &&
        turn(c, d, a) * turn(c, d, b) < 0
      )
        return true;
    }
  }
  return false;
}
export function checkGraph(g: Graph, original: Parts) {
  const restored = trace(g);
  deepStrictEqual(restored, original);
  for (const poly of restored.flat())
    for (const ring of poly) ok(!crosses(ring), "self-crossing");
}
export function maskErrors(
  probes: { x: number; y: number; owner: string | null }[],
  observed: (string | null)[],
  land: (x: number, y: number) => boolean,
) {
  ok(probes.length === observed.length);
  return probes.flatMap(({ x, y, owner }, i) =>
    observed[i] !== owner || (!land(x, y) && owner !== null) ? [i] : [],
  );
}
if (import.meta.main) {
  const dir = "coverage/boundaries/graphs/";
  mkdirSync(dir, { recursive: true });
  let view = 0,
    edges = 0,
    arcs = 0,
    shared = 0;
  const warnings: string[] = [];
  const hash = createHash("sha256");
  for (const { rows, start, end, view: choice } of frames(true)) {
    const parts = restoreBorders(rows).map(({ geometry: g }) =>
      g.type === "Polygon" ? [g.coordinates] : g.coordinates,
    );
    const g = graph(parts);
    const restored = trace(g);
    deepStrictEqual(restored, parts);
    const owners = new Map<number, Set<number>>();
    for (const [i, multi] of g.paths.entries())
      for (const [j, poly] of multi.entries())
        for (const [k, path] of poly.entries()) {
          if (crosses(parts[i][j][k])) warnings.push([view, i, j, k].join(","));
          for (const ref of path) {
            const id = ref < 0 ? ~ref : ref;
            const set = owners.get(id) ?? new Set<number>();
            set.add(i);
            owners.set(id, set);
            edges++;
          }
        }
    arcs += g.arcs.length;
    shared += [...owners.values()].filter((s) => s.size > 1).length;
    const content = JSON.stringify({
      start,
      end: end === 0 ? -1 : end,
      choice,
      ...g,
    });
    hash.update(content);
    writeFileSync(dir + view++ + ".json", content);
  }
  const result = {
    view,
    edges,
    arcs,
    shared,
    warnings,
    hash: hash.digest("hex"),
  };
  writeFileSync(
    "docs/review/boundaries/graphs.json",
    JSON.stringify(result, null, 2) + "\n",
  );
  console.log({ ...result, warnings: warnings.length });
}
