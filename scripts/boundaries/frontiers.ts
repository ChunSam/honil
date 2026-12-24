import { strict as assert } from "node:assert";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import lib from "geographiclib-geodesic";
import { format } from "prettier";
import type { graph } from "./graph.ts";

type Edge = [number[], number[]];
export function inspect(r: number[][]) {
  assert.deepEqual(r[0], r.at(-1));
  const rows = r.slice(1).map(([u, v], i) => {
    const [x, y] = r[i],
      dx = u - x,
      dy = v - y,
      len = Math.hypot(dx, dy);
    const metres = lib.Geodesic.WGS84.Inverse(y, x, v, u).s12!;
    assert(metres > 0);
    const axis =
      len < 0.5 && Math.abs(dx) < 0.05 * len
        ? 1
        : len < 0.5 && Math.abs(dy) < 0.05 * len
          ? 2
          : 0;
    return { metres, long: len >= 1, axis };
  });
  return rows.map(({ metres, long, axis }, i) => {
    const before = rows[(i + rows.length - 1) % rows.length].axis;
    return { metres, long, step: !!(axis && before && axis !== before) };
  });
}
export function verifyPair(edges: Edge[]) {
  assert.equal(edges.length, 2);
  assert.deepEqual(edges[0], [edges[1][1], edges[1][0]]);
}
export function seamType(ids: string[], refs: string[]) {
  if (ids.length !== 2 || ids[0] !== ids[1]) return null;
  return refs.some((x) => x.endsWith("-lantau") || x.endsWith("-zhoushan"))
    ? "B06-seam"
    : "aggregate-review";
}
export function historicalFeature(ids: string[], from: number, to: number) {
  if (
    ids.includes("Q7209") &&
    ids.includes("Q13414776") &&
    from <= -203 &&
    to >= -203
  )
    return "honggou-investigation";
  if (ids.includes("Q7209") && ids.includes("Q28405"))
    return "paesu-investigation";
  return "unlocated";
}
const docs = "docs/review/boundaries/",
  dir = "coverage/boundaries/";
const read = (name: string) => readFileSync(name, "utf8"),
  hash = (s: string) => createHash("sha256").update(s).digest("hex");
if (import.meta.main) {
  const inland = read(docs + "inland-research.tsv"),
    coast = read(docs + "east-research.tsv");
  const approved = JSON.parse(read(docs + "east-holds.json"));
  assert.equal(hash(coast), approved.study);
  const sources: Record<string, string> = {
    ...approved.sources,
    ZY: "https://zh.wikisource.org/wiki/春秋左氏傳/隱公",
    ZZ: "https://zh.wikisource.org/zh-hant/春秋左氏傳/昭公",
    honggou: "https://www.geog.com.cn/EN/10.11821/dlxb201704012",
    channel:
      "https://www.sciencedirect.com/science/article/abs/pii/S0031018223005278",
    lelang: "https://encykorea.aks.ac.kr/Article/E0011576",
  };
  for (const id of [
    "002",
    "005",
    "008",
    "035",
    "036",
    "037",
    "038",
    "042",
    "045",
  ])
    sources["S" + id] = "https://zh.wikisource.org/zh-hant/史記/卷" + id;
  const records = new Map(
    [coast, inland]
      .flatMap((t) => t.trim().split("\n").slice(1))
      .map((line) => {
        const [id, a, b, refs, scope, limit] = line.split("\t");
        assert(scope && limit && refs.split(",").every((k) => sources[k]));
        return [id, { a: +a, b: +b, refs: refs.split(",") }];
      }),
  );
  const forward = read(dir + "coast-review.jsonl");
  assert.equal(hash(forward), approved.forward);
  const inv = read(dir + "inventory.jsonl");
  assert.equal(hash(inv), JSON.parse(read(docs + "inventory.json")).inventory);
  const views = inv
    .trim()
    .split("\n")
    .map((l) => JSON.parse(l));
  const expected = JSON.parse(read(docs + "east-bce.json"));
  const input = createHash("sha256"),
    queue = createHash("sha256");
  const rows: string[] = [];
  const ids = new Set<string>();
  let arcs = 0,
    refs = 0,
    shared = 0,
    triples = 0,
    steps = 0,
    long = 0,
    land = 0,
    water = 0,
    prior = 0,
    seams = 0,
    aggregates = 0,
    bridge = 0,
    metres = 0;
  const features: Record<string, number> = {};
  const parts = new Map<
    number,
    {
      output: number;
      part: number;
      id: string;
      recipe: string | null;
      entries: [
        number,
        number,
        number,
        string,
        number | null,
        number,
        string,
        string,
      ][];
    }[]
  >();
  for (const line of forward.trim().split("\n")) {
    const row = JSON.parse(line);
    const group = parts.get(row.view) ?? [];
    group.push(row);
    parts.set(row.view, group);
  }
  for (const [v, state] of views.entries()) {
    const raw = read(dir + "graphs/" + v + ".json"),
      batch = read(dir + "batches/" + v + ".json");
    input.update(raw);
    queue.update(batch);
    if (!parts.has(v)) continue;
    const g = JSON.parse(raw) as ReturnType<typeof graph>;
    const owners: number[] = JSON.parse(batch).owners;
    const uses = new Map<
      number,
      {
        edge: Edge;
        id: string;
        address: number[];
        basis: string;
        kind: string;
        step: boolean;
        long: boolean;
        metres: number;
        refs: string[];
      }[]
    >();
    const nodes = new Map<string, Set<string>>();
    for (const { output, part, id, recipe, entries } of parts.get(v)!) {
      assert.equal(state.output[output][0], id);
      ids.add(id);
      const rings = g.paths[output][part];
      const points = rings.map((r) =>
        r.map((x) => {
          const [a, b] = g.arcs[x < 0 ? ~x : x];
          return (x < 0 ? [b, a] : [a, b]) as Edge;
        }),
      );
      const diagnostics = points.map((r) => {
        for (const [i, [a]] of r.entries())
          assert.deepEqual(a, r[(i + r.length - 1) % r.length][1]);
        return inspect([r[0][0], ...r.map((e) => e[1])]);
      });
      const rec = records.get(id);
      if (!recipe)
        assert(
          rec && rec.a <= state.start && Math.min(-1, state.end) <= rec.b,
          id,
        );
      for (const [h, k, arc, kind, , , , basis] of entries) {
        const signed = rings[h][k],
          edge = points[h][k];
        assert.equal(signed < 0 ? ~signed : signed, arc);
        assert.equal(owners[arc], 0);
        const use = uses.get(arc) ?? [];
        use.push({
          edge,
          id,
          address: [output, part, h, k],
          basis,
          kind,
          ...diagnostics[h][k],
          refs: recipe ? [recipe] : rec!.refs,
        });
        uses.set(arc, use);
        for (const p of edge) {
          const key = p.join(),
            set = nodes.get(key) ?? new Set<string>();
          set.add(id);
          nodes.set(key, set);
        }
        refs++;
      }
    }
    assert.equal(uses.size, owners.filter((x) => x === 0).length);
    const junctions = [...nodes]
      .filter(([, s]) => s.size >= 3)
      .map(([point, s]) => [point, [...s]]);
    triples += junctions.length;
    const data = [];
    for (const [arc, list] of uses) {
      arcs++;
      assert(list.length <= 2);
      if (list.length === 2) {
        verifyPair(list.map((x) => x.edge));
        shared++;
      }
      const parties = list.map((r) => r.id);
      const feature = historicalFeature(parties, state.start, state.end);
      const evidence = new Set(list.flatMap((r) => r.refs));
      if (feature === "honggou-investigation")
        for (const s of ["S007", "S008", "honggou"]) evidence.add(s);
      if (feature === "paesu-investigation") evidence.add("S115");
      const old = list.every((r) =>
        ["coast-anchor", "island"].includes(r.basis),
      );
      const gap = list.some((r) => r.basis === "documented-gap");
      const seam = seamType(parties, [...evidence]);
      const decision =
        seam ??
        (old
          ? "B06-anchor"
          : gap
            ? "documented-gap"
            : list[0].kind === "wet"
              ? "B06-offshore"
              : "precision-hold");
      if (seam === "B06-seam") seams++;
      else if (seam) aggregates++;
      else if (old) prior++;
      else if (gap) bridge++;
      else if (decision === "B06-offshore") water++;
      else land++;
      const d = list[0];
      metres += d.metres;
      if (d.long) long++;
      steps += list.filter((r) => r.step).length;
      features[feature] = (features[feature] ?? 0) + 1;
      data.push({
        arc,
        addresses: list.map((r) => r.address),
        ids: parties,
        rows: list.map((r) => state.output[r.address[0]][2]),
        reason:
          decision === "precision-hold"
            ? feature !== "unlocated"
              ? "No dated channel trace with accuracy controls"
              : parties.length === 2
                ? "The two accounts do not locate an agreed common line"
                : "No surveyed outer limit in the cited accounts"
            : decision,
        feature,
        evidence: [...evidence],
        decision,
        metres: d.metres,
        long: d.long,
        steps: list.map((r) => r.step),
        tolerance: null,
        residual: null,
        deviation: null,
      });
    }
    rows.push(
      JSON.stringify({
        v,
        from: state.start,
        to: Math.min(state.end, -1),
        choice: state.view,
        junctions,
        data,
      }),
    );
  }
  assert.equal(
    input.digest("hex"),
    JSON.parse(read(docs + "graphs.json")).hash,
  );
  assert.equal(queue.digest("hex"), expected.queue);
  assert.equal(refs, expected.refs);
  assert.equal(arcs, expected.arcs);
  assert.equal(parts.size, expected.views);
  assert.deepEqual([...ids].sort(), Object.keys(expected.byId).sort());
  const payload = rows.join("\n") + "\n";
  writeFileSync(dir + "frontiers.jsonl", payload);
  const out = {
    graph: JSON.parse(read(docs + "graphs.json")).hash,
    forward: approved.forward,
    inland: hash(inland),
    coast: hash(coast),
    ledger: hash(payload),
    arcs,
    refs,
    shared,
    triples,
    steps,
    long,
    metres,
    land,
    water,
    prior,
    seams,
    aggregates,
    bridge,
    features,
    sources,
  };
  writeFileSync(
    docs + "frontiers.json",
    await format(JSON.stringify(out), { parser: "json" }),
  );
  console.log({ ...out, sources: undefined });
}
