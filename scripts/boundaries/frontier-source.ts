import { readFileSync, writeFileSync } from "node:fs";
import { strict as assert } from "node:assert";
import { createHash } from "node:crypto";
import { batchArgs } from "./batch-args.ts";
import { auditBudget } from "./budget.ts";

type Grid = { scale: number[]; translate: number[] };
export function sourceIndex(rings: number[][][], grid: Grid) {
  const key = (p: number[]) =>
    p
      .slice(0, 2)
      .map((x, i) => Math.round((x - grid.translate[i]) / grid.scale[i]))
      .join();
  const edges = new Set<string>(),
    points = new Set<string>();
  const edge = (a: string, b: string) => (a < b ? a + "/" + b : b + "/" + a);
  for (const ring of rings) {
    let last = "";
    for (const p of ring) {
      const k = key(p);
      points.add(k);
      if (last && last !== k) edges.add(edge(last, k));
      last = k;
    }
  }
  return (a: number[], b: number[]) => {
    const x = key(a),
      y = key(b);
    return edges.has(edge(x, y))
      ? "edge"
      : points.has(x) && points.has(y)
        ? "nonadjacent"
        : "missing";
  };
}

if (import.meta.main) {
  const { name } = batchArgs(process.argv),
    doc = "docs/review/boundaries/" + name,
    pace = auditBudget();
  const get = (f: string) => JSON.parse(readFileSync(f, "utf8"));
  const raw = readFileSync("coverage/boundaries/" + name + "/frontiers.json");
  assert.equal(
    createHash("sha256").update(raw).digest("hex"),
    get(doc + "-frontiers.json").ledger,
  );
  const inv = readFileSync("coverage/boundaries/inventory.jsonl", "utf8")
    .trim()
    .split("\n")
    .map((x) => JSON.parse(x));
  const source = get("data-raw/cliopatria/cliopatria.geojson").features;
  await pace();
  let grid: Grid | undefined,
    view = -1;
  const index = new Map<number, ReturnType<typeof sourceIndex>>();
  const exceptions = ["index,view,id,row,kind,diagnostic"];
  let count = 0;
  for (const [i, r] of JSON.parse(raw.toString()).entries()) {
    if (view !== r.v) {
      await pace();
      view = r.v;
      const transform = get("public/data/base/" + inv[view].file).transform;
      grid ??= transform;
      assert.deepEqual(transform, grid);
    }
    if (r.source.length !== 1 || typeof r.source[0] !== "number") {
      exceptions.push([i, r.v, r.id, "", "composite", r.long || r.step].join());
      continue;
    }
    const row = r.source[0];
    if (!index.has(row)) {
      const g = source[row].geometry;
      assert(grid);
      index.set(
        row,
        sourceIndex(
          g.type === "Polygon" ? g.coordinates : g.coordinates.flat(),
          grid,
        ),
      );
    }
    const kind = index.get(row)!(r.a, r.b);
    if (kind === "edge") count++;
    else exceptions.push([i, r.v, r.id, row, kind, r.long || r.step].join());
  }
  assert.equal(
    count + exceptions.length - 1,
    get(doc + "-frontiers.json").count,
  );
  writeFileSync(doc + "-source.csv", exceptions.join("\n") + "\n");
  console.log(index.size, count, exceptions.length - 1);
}
