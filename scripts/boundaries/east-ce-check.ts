import korean from "../../data-src/korean-islands.json" with { type: "json" };
import japan from "../../data-src/japan-islands.json" with { type: "json" };
import southern from "../../data-src/southern-islands.json" with { type: "json" };
import jeju from "../../data-src/jeju-islands.json" with { type: "json" };
import medieval from "../../data-src/medieval-islands.json" with { type: "json" };
import lanka from "../../data-src/lanka-islands.json" with { type: "json" };
import dongshan from "../../data-src/dongshan-islands.json" with { type: "json" };
import original from "../../data-src/east-asia-islands.json" with { type: "json" };
import { strict as assert } from "node:assert";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import clip, { type MultiPolygon, type Pair } from "polygon-clipping";
import { area, intersect, bounds, overlaps } from "../remaining/measure.ts";
import { detailedLand, landSource } from "../build-land.ts";
import { displayBorders } from "../../src/globe/border-display.ts";
import { isLand, shoreFit } from "../../src/globe/shore-fit.ts";
import { firstCrossing } from "../../src/globe/ring-check.ts";
import { toPolities, type PolityFeature } from "../../src/data/loader.ts";
import { mergeYear, runtimeOverlays } from "../../src/data/merge.ts";
import {
  markEasternIslands,
  easternNotes,
  beforeLanka,
  beforeEastern,
  beforeDongshan,
} from "../../src/data/roman-islands.ts";
function denseArea(shape: MultiPolygon) {
  return area(
    shape.map((p) =>
      p.map((r) =>
        r.flatMap(([x, y], i) => {
          if (!i) return [[x, y] as Pair];
          const [a, b] = r[i - 1],
            n = Math.ceil(Math.hypot(x - a, y - b) / 0.0002);
          return Array.from({ length: n }, (_, j): Pair => [
            a + ((x - a) * (j + 1)) / n,
            b + ((y - b) * (j + 1)) / n,
          ]);
        }),
      ),
    ),
  );
}
const land = (await detailedLand()).features.flatMap(({ geometry: g }) =>
  g.type === "Polygon" ? [g.coordinates] : g.coordinates,
) as MultiPolygon;
const additional = process.argv.includes("--dongshan");
const south = process.argv.includes("--lanka");
const korea = process.argv.includes("--jeju");
const japanese = process.argv.includes("--awaji")
  ? 1062
  : process.argv.includes("--yashiro")
    ? 1059
    : process.argv.includes("--kyushu")
      ? 15
      : 0;
const peninsula = korean.rules.find((r) =>
  process.argv.includes("--" + r.id.split("-").at(-1)),
)?.index;
const target =
  peninsula ||
  japanese ||
  (process.argv.includes("--lantau")
    ? 1371
    : process.argv.includes("--medieval-dongshan")
      ? 1438
      : 0);
const polonnaruwa = south && process.argv.includes("--polonnaruwa");
const later =
  polonnaruwa || target !== 0 || korea || process.argv.includes("--medieval");
const pinned = south
  ? {
      ...lanka,
      rules: lanka.rules.filter((r) =>
        polonnaruwa
          ? r.start >= 1000
          : r.start < 1000 && r.start >= 500 === later,
      ),
    }
  : peninsula
    ? { ...korean, rules: korean.rules.filter((r) => r.index === target) }
    : japanese
      ? { ...japan, rules: japan.rules.filter((r) => r.index === target) }
      : target
        ? {
            ...southern,
            rules: southern.rules.filter((r) => r.index === target),
          }
        : korea
          ? jeju
          : later
            ? medieval
            : additional
              ? dongshan
              : original;
const notes = (p: PolityFeature["properties"]) =>
  easternNotes(p).filter((r) => pinned.rules.some((rule) => rule.id === r.id));
assert.equal(pinned.coast, landSource);
if (additional || target === 1438)
  assert.deepEqual(clip.intersection(land[1438], land[4]), []);
for (const r of pinned.rules) {
  assert.equal(
    createHash("sha256").update(JSON.stringify(r.ring)).digest("hex"),
    r.sha256,
  );
  assert.deepEqual([r.ring], land[r.index]);
}
const get = (path: string) => JSON.parse(readFileSync(path, "utf8"));
const inv = readFileSync("coverage/boundaries/inventory.jsonl", "utf8")
  .trim()
  .split("\n")
  .map((line) => JSON.parse(line));
const atlas = get("public/data/base/coast.json");
const overlays = runtimeOverlays(
  get("public/data/overlay/east-asia.geojson").features,
  false,
);
const show = (rows: PolityFeature[]) =>
  shoreFit(displayBorders(rows), (x, y) => isLand(atlas, x, y));
const multi = ({ geometry: g }: PolityFeature) =>
  (g.type === "Polygon" ? [g.coordinates] : g.coordinates) as MultiPolygon;
import { auditBudget } from "./budget.ts";
const pace = auditBudget();
const preview = process.argv.includes("--preview");
const applications = new Map<string, number>();
let total = 0,
  maxGap = 0,
  maxError = 0;
for (
  let v = polonnaruwa ? 304 : later ? 188 : 106;
  v < inv.length && inv[v].start <= (polonnaruwa ? 1235 : later ? 999 : 499);
  v++
) {
  await pace();
  const { file, start, end, choices } = inv[v];
  const base = toPolities(get("public/data/base/" + file));
  const merged = mergeYear(base, overlays, start, new Set(choices));
  const marked = (data: PolityFeature[], year: number) => {
    const selected = preview ? markEasternIslands(data, year, true) : data;
    if (south || later) return selected;
    return beforeLanka(additional ? selected : beforeDongshan(selected));
  };
  const rows = marked(merged, start);
  const previous = south
    ? beforeLanka(rows)
    : additional
      ? beforeDongshan(rows)
      : beforeEastern(
          rows,
          // The same mask may be a separate addition on a different source.
          (later ? pinned : original).rules
            .filter((r) => !peninsula || (start >= r.start && start <= r.end))
            .map((r) => r.index),
        );
  const baseline = target
    ? show(
        beforeEastern(
          rows,
          peninsula
            ? korean.rules
                .filter((r) => start >= r.start && start <= r.end)
                .map((r) => r.index)
            : japanese
              ? [15, 1059, 1062]
              : [1371, 1438],
        ),
      )
    : [];
  const before = show(previous),
    after = show(rows);
  const expected = pinned.rules.filter(
    (r) => (preview || r.reviewed) && start >= r.start && start <= r.end,
  );
  assert.deepEqual(
    rows
      .flatMap((f) => notes(f.properties))
      .map((r) => r.id)
      .sort(),
    expected.map((r) => r.id).sort(),
  );
  const last = mergeYear(base, overlays, end, new Set(choices));
  assert.deepEqual(after, show(marked(last, end)));
  for (const [k, row] of after.entries())
    if (!notes(row.properties).length)
      assert.deepEqual(row.geometry, before[k].geometry);
  for (const [i, f] of rows.entries()) {
    const rules = notes(f.properties);
    if (!rules.length) continue;
    const old = multi(before[i]),
      current = multi(after[i]);
    assert.equal(old.length, current.length);
    const parts = after.flatMap((f, k) =>
      multi(f).map((p, j) => ({ p, k, j, b: bounds([p]) })),
    );
    const changes = rules.map((rule) => {
      const map: Partial<Record<number, number>> = rule.parts;
      const j = map[rows[i].properties.row!];
      assert(j !== undefined);
      return j;
    });
    for (const [j, p] of current.entries())
      if (!changes.includes(j)) assert.deepEqual(p, old[j]);
    for (const [n, rule] of rules.entries()) {
      const j = changes[n],
        p = current[j],
        island = land[rule.index];
      // Equal planar edges can have different subdivisions after a second clip.
      // Compare the same fine sampling on both sides of the mainland join.
      const measure = south || additional || target ? denseArea : area;
      if (south) {
        assert.equal(clip.difference(island, old[j]).length, 13);
        assert.equal(p.length, 2);
        const lagoon = [p[1]];
        assert.deepEqual(clip.intersection(lagoon, island), []);
        const extra = clip.difference(p, old[j]);
        for (const k of [334, 1926, 3360, 3363, 4600, 4604, 4605, 4610, 4618])
          assert.deepEqual(clip.intersection(extra, land[k]), []);
        assert.deepEqual(clip.difference(old[j], p), []);
        assert.deepEqual(clip.difference(p, old[j], island), []);
      }
      if (additional || target === 1438) {
        const extra = clip.difference(p, old[j]);
        assert.deepEqual(clip.intersection(extra, land[4]), []);
        assert.deepEqual(clip.difference(old[j], p), []);
      }
      const missing = measure(clip.difference(island, old[j]));
      const gain = measure(clip.difference(p, old[j]));
      const delta = area(clip.xor(clip.union(old[j], island), p));
      assert(Math.abs(missing - gain) < 1e-7);
      assert(missing > 0 && delta < 1e-7);
      assert.equal(area(clip.difference(island, p)), 0);
      const hit = clip.intersection(island, p);
      maxGap = Math.max(maxGap, denseArea(clip.difference(island, hit)) * 1e6);
      maxError = Math.max(
        maxError,
        Math.abs(denseArea([island]) - denseArea(hit)) * 1e6,
      );
      if (peninsula || japanese || rule.index === 1371 || rule.index === 1438) {
        const [x, y, u, w] = bounds([island]);
        const remote = (shape: typeof p) =>
          new Set(
            shape
              .flat()
              .filter(([a, b]) => a < x || a > u || b < y || b > w)
              .map((pt) => pt.join()),
          );
        assert.deepEqual(remote(old[j]), remote(p));
      }
      for (const r of p) assert(!firstCrossing(r));
      for (const part of parts)
        if ((part.k !== i || part.j !== j) && overlaps(part.b, bounds([p]))) {
          const hit = intersect([p], [part.p]);
          if (target) {
            const prior = intersect(
              [multi(baseline[i])[j]],
              [multi(baseline[part.k])[part.j]],
            );
            assert.deepEqual(hit, prior);
            assert.deepEqual(intersect([island], [part.p]), []);
            if (hit.length)
              console.log(
                "existing",
                v,
                f.properties.id,
                rows[part.k].properties.id,
                area(hit),
                bounds(hit),
              );
          } else assert.equal(area(hit), 0, [v, i, j, part.k, part.j].join());
        }
      console.log(v, rule.index, missing, gain, p.length);
      applications.set(rule.id, (applications.get(rule.id) ?? 0) + 1);
      total++;
    }
  }
}
if (south) {
  const counts = polonnaruwa ? [4, 1] : later ? [19, 83] : [10, 54, 18];
  assert.equal(pinned.rules.length, counts.length);
  for (const [i, rule] of pinned.rules.entries())
    assert.equal(
      applications.get(rule.id) ?? 0,
      preview || rule.reviewed ? counts[i] : 0,
    );
  console.log(applications);
} else if (additional) {
  const counts: Record<string, number> = {
    "han-1-dongshan": 1,
    "han-30-dongshan": 17,
    "wu-224-dongshan": 7,
    "jin-283-dongshan": 30,
    "song-426-dongshan": 13,
    "qi-480-dongshan": 4,
  };
  assert.deepEqual(
    dongshan.rules.map((r) => r.id),
    Object.keys(counts),
  );
  for (const rule of dongshan.rules)
    assert.equal(
      applications.get(rule.id) ?? 0,
      preview || rule.reviewed ? counts[rule.id] : 0,
    );
  if (preview) assert.equal(total, 72);
} else if (later) {
  assert.equal(
    total,
    pinned.rules.reduce(
      (sum, r) =>
        sum +
        (preview || r.reviewed
          ? inv.filter((s) => s.start >= r.start && s.end <= r.end).length
          : 0),
      0,
    ),
  );
} else assert.equal(total, 173);
assert(maxGap < 0.001 && maxError < 0.001);
console.log({ total, maxGap, maxError });
