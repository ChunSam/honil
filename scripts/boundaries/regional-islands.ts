import { ryukyuRule } from "../../src/data/ryukyu.ts";
import { auditBudget } from "./budget.ts";
import { batchArgs } from "./batch-args.ts";
import clip from "polygon-clipping";
import { strict as assert } from "node:assert";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { format } from "prettier";
import type { Polygon } from "polygon-clipping";
import { area, bounds, overlaps, intersect } from "../remaining/measure.ts";
import { assertTheory, overlapArea } from "./islands.ts";
import { toPolities } from "../../src/data/loader.ts";
import { markDisplayCuts } from "../../src/data/display-cuts.ts";
import {
  mergeDisplayYear,
  mergeFills,
  mergeYear,
  restoreBorders,
  runtimeOverlays,
} from "../../src/data/merge.ts";
import { displayBorders } from "../../src/globe/border-display.ts";
import { isLand, shoreFit } from "../../src/globe/shore-fit.ts";
import { mainlands } from "./regional.ts";
import { region, zones } from "./batches.ts";
import type { MultiPolygon } from "polygon-clipping";
type Variant = { file: string; start: number; end: number; choices: string[] };
export function theoryPeers<T extends Variant>(s: Variant, all: T[]) {
  const peers = all.filter(
    (t) =>
      t.file === s.file &&
      t.start === s.start &&
      t.end === s.end &&
      t.choices.join() !== s.choices.join(),
  );
  assert(peers.length > 0, "Missing alternate interpretation");
  return peers;
}
export function medievalSwitch(year: number, choices: string[]) {
  assert.equal(choices.length, 1);
  if (year === 500) {
    assert(["goguryeo-south-han", "goguryeo-south-bay"].includes(choices[0]));
    return ["Q28370", "Q28428"];
  }
  assert(year >= 676 && year <= 734);
  assert(["silla-north-daedong", "silla-north-yeseong"].includes(choices[0]));
  return year <= 681 ? ["Q28456", "Q9683"] : ["Q715257"];
}
export function checkTangSwitch(
  year: number,
  a: MultiPolygon,
  b: MultiPolygon,
) {
  assert(year >= 676 && year <= 681);
  const changes = clip.xor(a, b);
  assert(changes.length);
  for (const [x, y] of changes.flat(2))
    assert(x > 123 && x < 131 && y > 34 && y < 44, JSON.stringify([x, y]));
}
export function islandKeys(edges: number[][], zone: number) {
  const exclude = mainlands(zone);
  return new Set(edges.map(([p]) => p).filter((p) => !exclude.includes(p)));
}
export function physicalIslands(windows: [string, number[]][]) {
  return new Set(
    windows.filter(([key]) => !key.includes(",")).map(([key]) => Number(key)),
  );
}
export function remoteOwner(parts: MultiPolygon) {
  const owners = new Set(parts.flat(2).map((p) => region(p, p)));
  assert.deepEqual([...owners], [2]);
  return 2;
}
export function classify(
  p: number,
  dates: number[],
  filled: number,
  land: number,
  ids: string[],
  unfilled?: number,
) {
  assert(land > 0 && filled >= 0 && filled <= land + 0.001);
  if (!filled) {
    assert.equal(ids.length, 0);
    return "empty";
  }
  assert(ids.length);
  if (p === 3891 && dates[1] < 0) {
    assert.deepEqual(ids, ["Q7209"]);
    assert(dates[1] < -46 || dates[0] >= -46);
    return dates[0] < -46 ? "H1" : "H2";
  }
  if (dates[0] > 0) {
    assert(
      unfilled !== undefined &&
        unfilled >= 0 &&
        Math.abs(unfilled + filled - land) < 0.01,
    );
    return unfilled > 1e-6 ? "partial" : "full-unverified";
  }
  return filled < land - 1e-6 ? "partial" : "full-unverified";
}
const read = (s: string) => readFileSync(s, "utf8"),
  hash = (s: string) => createHash("sha256").update(s).digest("hex");
const { name } = batchArgs(process.argv),
  root = "coverage/boundaries/",
  dir = root + name + "/",
  docs = "docs/review/boundaries/";
export function checkRemoteTang(name: string, year: number) {
  return (
    ["2-southeast-asia", "2-south-asia", "2-central-north-asia"].includes(
      name,
    ) &&
    year >= 676 &&
    year <= 681
  );
}
if (import.meta.main) {
  const tver = process.argv.includes("--tver-preview");
  if (tver) assert.equal(name, "3-central-north-asia");
  const inland = process.argv.includes("--south-1000-preview");
  if (inland) assert.equal(name, "3-south-asia");
  const southern = process.argv.includes("--south-500-preview");
  if (southern) assert.equal(name, "2-south-asia");
  const bagan = process.argv.includes("--bagan-preview");
  if (bagan) assert.equal(name, "3-southeast-asia");
  const funan = process.argv.includes("--funan-preview");
  if (funan) assert.equal(name, "2-southeast-asia");
  const preview = process.argv.includes("--burgundy-preview");
  if (preview) assert.equal(name, "1-europe");
  const prefix = tver
    ? "tver-preview-"
    : inland
      ? "south-1000-preview-"
      : bagan
        ? "bagan-preview-"
        : southern
          ? "south-500-preview-"
          : funan
            ? "funan-preview-"
            : preview
              ? "burgundy-preview-"
              : "";

  const forward = JSON.parse(read(docs + name + ".json")),
    previous = JSON.parse(read(docs + name + "-frontiers.json"));
  const get = (file: string, digest: string) => {
    const input = read(dir + file + ".json");
    assert.equal(hash(input), digest);
    return JSON.parse(input);
  };
  const catalog = get("catalog", forward.catalog);
  const states = get("states", previous.input);
  const inventory = read(root + "inventory.jsonl");
  assert.equal(
    hash(inventory),
    JSON.parse(read(docs + "inventory.json")).inventory,
  );
  const raw = read("data-raw/cliopatria/cliopatria.geojson");
  assert.equal(hash(raw), JSON.parse(read(docs + "inventory.json")).source);
  const source = JSON.parse(raw).features;
  const transfers = [];
  const inv = inventory
    .trim()
    .split("\n")
    .map((s) => JSON.parse(s));
  const atlas = JSON.parse(read("public/data/base/coast.json"));
  const overlays = runtimeOverlays(
    JSON.parse(read("public/data/overlay/east-asia.geojson")).features,
    false,
  );
  const physical = physicalIslands(catalog.windows);
  const zone = batchArgs(process.argv).zone;
  assert.equal(forward.expected.zone, zones[zone]);
  assert.deepEqual(physical, islandKeys(catalog.edges, zone));
  const records = [],
    parts = [],
    conflicts = [],
    switches = [],
    suppressed = [];
  let pairs = 0;
  const status: Record<string, number> = {};
  const touched = new Set<number>();
  const observations = forward.observations.map(
    ({ digest }: { digest: string }, i: number) => get(String(i), digest),
  );
  const pace = auditBudget();
  for (const { v, rows, dates, observation } of states) {
    await pace();
    const state = inv[v];
    const data = observations[observation];
    const seen = new Set<number>();
    for (const [index, [key]] of catalog.windows.entries()) {
      if (key.includes(",")) continue;
      const p = +key;
      assert(physical.has(p) && !seen.has(p));
      seen.add(p);
      const { filled, land, ids, unfilled } = data.results[index];
      const code = classify(p, dates, filled, land, ids, unfilled);
      if (filled) touched.add(p);
      status[code] = (status[code] ?? 0) + 1;
      records.push([v, p, code, ids, filled, land]);
    }
    assert.deepEqual(seen, physical);
    for (const [row, id, refs, targets, members] of state.inputs)
      if (forward.byId[id] && !refs.length) {
        assert(targets.length || members.length);
        suppressed.push([v, row, id, targets, members]);
      }
    if (!rows.length) continue;
    const base = toPolities(JSON.parse(read("public/data/base/" + state.file)));
    const render = (choices: string[]) => {
      const merged = (
        name === "4-east-asia" || name === "4-east-asia-replay"
          ? mergeYear
          : mergeDisplayYear
      )(base, overlays, dates[0], new Set(choices));
      const rowsToShow =
        (tver && v === 358) ||
        inland ||
        southern ||
        (bagan && dates[0] === 1046) ||
        (funan && dates[0] >= 555 && dates[1] <= 616) ||
        (preview && dates[0] >= 443 && dates[1] <= 450)
          ? markDisplayCuts(merged, dates[0], true)
          : merged;
      return shoreFit(displayBorders(rowsToShow), (x, y) =>
        isLand(atlas, x, y),
      );
    };
    const fills = render(state.choices);
    const ids = fills.map((f) => f.properties.id);
    const active = new Set<number>(rows.map(([i]: number[]) => i));
    const expectedIds = state.output.map((r: string[]) => r[0]);
    const rule = ryukyuRule(dates[0]);
    if (rule && name !== "4-east-asia" && name !== "4-east-asia-replay") {
      const source = expectedIds.indexOf(rule.owner);
      assert(source >= 0);
      assert.deepEqual(fills.at(-1)?.properties.lineage, [rule.row]);
      assert.equal(fills.at(-1)?.properties.overlayId, rule.id);
      if (active.has(source)) active.add(expectedIds.length);
      expectedIds.push("Q28025");
    }
    assert.deepEqual(ids, expectedIds);
    assertTheory(state.choices, ids);
    const all = fills.flatMap(({ geometry: g }, i) =>
      (
        (g.type === "Polygon" ? [g.coordinates] : g.coordinates) as Polygon[]
      ).map((poly, j) => ({ i, j, poly, b: bounds(poly) })),
    );
    for (const i of active) {
      const siblings = all.filter((p) => p.i === i);
      assert(siblings.length);
      for (const { j, b, poly } of siblings) {
        const km = area([poly]);
        assert(km > 0);
        parts.push([v, i, j, ids[i], b, km, poly.length - 1]);
      }
    }
    for (const [i, a] of all.entries())
      for (const b of all.slice(i + 1))
        if ((active.has(a.i) || active.has(b.i)) && overlaps(a.b, b.b)) {
          pairs++;
          const common = overlapArea(a.poly, b.poly);
          if (common > 0) {
            const overlap = intersect([a.poly], [b.poly]);
            const [r, t] = [a.i, b.i]
              .map(
                (i) =>
                  state.output[i]?.[2][0] ?? fills[i].properties.lineage![0],
              )
              .sort((x, y) => x - y);
            const maurya = r === 509 ? r : t;
            const neighbour = maurya === r ? t : r;
            if (
              v < 50 ||
              v > 63 ||
              maurya !== (v < 60 ? 509 : 599) ||
              ![515, 520].includes(neighbour)
            ) {
              conflicts.push([v, a.i, a.j, b.i, b.j, common]);
              continue;
            }
            const owner = remoteOwner(overlap);
            const original = area(
              clip.intersection(
                source[r].geometry.coordinates,
                source[t].geometry.coordinates,
              ),
            );
            assert(
              Math.abs(original - (neighbour === 515 ? 50.15909015264038 : 0)) <
                1e-10,
            );
            assert(
              Math.abs(
                common -
                  (neighbour === 515
                    ? 50.158345494610344
                    : 0.00032134038608996234),
              ) < 1e-10,
            );
            transfers.push({
              v,
              maurya,
              neighbour,
              owner,
              original,
              common,
              box: bounds(overlap),
              parts: overlap.length,
            });
          }
        }
    if (state.choices.length) {
      for (const peer of theoryPeers(state, inv)) {
        const other = peer.choices;
        // The inventory records the source outlines, before local corrections.
        const merged = restoreBorders(
          mergeFills(base, overlays, dates[0], new Set<string>(other)),
        );
        assert.deepEqual(
          merged.map((f) => [
            f.properties.id,
            f.properties.overlayId ?? null,
            hash(JSON.stringify(f.geometry)),
          ]),
          peer.output.map((r: unknown[]) => [r[0], r[1], r[4]]),
        );
        const off = render(other);
        assertTheory(
          other,
          off.map((f) => f.properties.id),
        );
        const local = (xs: typeof fills) =>
          xs.filter((f) => forward.byId[f.properties.id]);
        if (name === "1-east-asia" || name === "2-east-asia") {
          const changed = local(fills).filter(
            (f, i) =>
              JSON.stringify(f.geometry) !==
              JSON.stringify(local(off)[i].geometry),
          );
          assert.deepEqual(
            changed.map((f) => f.properties.id).sort(),
            name === "2-east-asia"
              ? medievalSwitch(dates[0], state.choices)
              : ["Q28370", "Q28428"],
          );
        } else if (checkRemoteTang(name, dates[0])) {
          const left = local(off),
            right = local(fills);
          assert.equal(left.length, right.length);
          let n = 0;
          const polys = (f: (typeof left)[number]) =>
            (f.geometry.type === "Polygon"
              ? [f.geometry.coordinates]
              : f.geometry.coordinates) as MultiPolygon;
          for (const [i, f] of left.entries()) {
            const g = right[i];
            if (f.properties.id !== "Q9683") {
              assert.deepEqual(f, g);
              continue;
            }
            const outside = ({
              baseSegments,
              ...props
            }: typeof f.properties) => ({
              ...props,
              vertices: baseSegments
                ?.flat()
                .filter(([x, y]) => !(x > 123 && x < 131 && y > 34 && y < 44))
                .map((p) => p.join())
                .sort(),
            });
            assert.deepEqual(outside(f.properties), outside(g.properties));
            checkTangSwitch(dates[0], polys(f), polys(g));
            n++;
          }
          assert.equal(n, 1);
        } else assert.deepEqual(local(off), local(fills));
        assert.deepEqual(render(state.choices), fills);
      }
      switches.push(v);
    }
  }
  function save(file: string, data: unknown) {
    const s = JSON.stringify(data);
    writeFileSync(dir + prefix + file + ".json", s);
    return hash(s);
  }
  const summary = {
    records: save("islands", records),
    components: save("components", parts),
    size: parts.length,
    physical: physical.size,
    status,
    touched: [...touched],
    pairs,
    conflicts,
    transfers,
    switches,
    suppressed,
    smallest: parts.sort((a, b) => Number(a[5]) - Number(b[5]))[0],
  };
  console.log(summary);
  writeFileSync(
    docs + prefix + name + "-islands.json",
    await format(JSON.stringify(summary), { parser: "json" }),
  );
  assert.deepEqual(conflicts, []);
  assert.deepEqual(
    transfers,
    [],
    "Approved BCE display cuts must resolve all remote transfers",
  );
}
