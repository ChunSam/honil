import { deepStrictEqual, ok } from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { frames } from "../remaining/export.ts";
import { epochs, overlays, theories } from "../remaining/fingerprint.ts";
import {
  partitionEpochs,
  restoreSwappedNames,
  selectPolities,
} from "../build-epochs.ts";
import { activeGroups } from "../../src/data/theories.ts";
import { activeOverlays, restoreBorders } from "../../src/data/merge.ts";
import type { PolityFeature } from "../../src/data/loader.ts";
import { SLIDER_MIN_YEAR, SLIDER_MAX_YEAR } from "../../src/data/epochs.ts";

type Slice = { start: number; end: number; view: string };
export function checkYears(
  slices: Slice[],
  expected: (year: number) => string[],
  min = SLIDER_MIN_YEAR,
  max = SLIDER_MAX_YEAR,
) {
  for (const s of slices) ok(s.start !== 0 && s.start <= s.end);
  let count = 0;
  for (let year = min; year <= max; year++) {
    if (!year) continue;
    const actual = slices
      .filter((s) => s.start <= year && year <= s.end)
      .map((s) => s.view);
    deepStrictEqual(actual.sort(), expected(year).sort(), String(year));
    ok(actual.filter((v) => v === "default").length === 1);
    count++;
  }
  return count;
}
export function components(g: PolityFeature["geometry"]) {
  const parts = g.type === "Polygon" ? [g.coordinates] : g.coordinates;
  ok(parts.length);
  return parts.map((poly) => {
    ok(poly.length);
    return poly.map((r) => {
      ok(r.length >= 4);
      deepStrictEqual(r[0], r.at(-1));
      return r.length - 1;
    });
  });
}
const hash = (s: string) => createHash("sha256").update(s).digest("hex");
if (import.meta.main) {
  const path = "docs/review/boundaries/";
  mkdirSync(path, { recursive: true });
  const raw = readFileSync("data-raw/cliopatria/cliopatria.geojson", "utf8");
  const source = selectPolities(restoreSwappedNames(JSON.parse(raw).features));
  const index = [...partitionEpochs(source.map((f) => f.properties))];
  deepStrictEqual(
    epochs(),
    index.map(({ start, end, file }) => ({ start, end, file })),
  );
  const lookup = new Map(index.map((e) => [e.file, e.active]));
  const recipes = overlays(),
    registry = theories();
  const state = (year: number) => {
    const groups = activeGroups(registry, year, recipes);
    let sets: string[][] = [[]];
    for (const group of groups)
      sets = sets.flatMap((s) =>
        group.map((t) => (t.default ? s : [...s, t.id])),
      );
    return sets.map((s) => s.join(",") || "default");
  };
  const baseIds = new Map<string, string>(),
    visible = new Map<string, string>(),
    tracked = new Set<number>();
  const slices: Slice[] = [];
  const data: string[] = [];
  let instances = 0,
    parts = 0,
    edges = 0,
    hidden = 0;
  const used = new Set<string>();
  for (const { file, base, rows, choices, start, end, view } of frames(true)) {
    deepStrictEqual(
      base.map((f) => [f.properties.row, f.properties.id]),
      lookup.get(file)!.map((p) => [p.row, p.id]),
    );
    const current = activeOverlays(recipes, start, new Set(choices));
    for (let year = start; year <= end; year++) {
      if (!year) continue;
      ok(
        index.some((e) => e.file === file && e.start <= year && year <= e.end),
      );
      const mode = (y: number) =>
        activeOverlays(recipes, y, new Set(choices)).map(
          ({ properties: p }) => [
            p.id,
            p.wholePartsThrough !== undefined && y <= p.wholePartsThrough,
          ],
        );
      deepStrictEqual(mode(year), mode(start));
    }
    const references = new Map<number, number[]>();
    const output = restoreBorders(rows).map(
      ({ properties: p, geometry }, i) => {
        visible.set(p.id, p.name);
        const lineage = p.lineage ?? (p.row === undefined ? [] : [p.row]);
        for (const row of lineage) {
          ok(base.some((f) => f.properties.row === row));
          const refs = references.get(row) ?? [];
          refs.push(i);
          references.set(row, refs);
        }
        ok(lineage.length || p.overlayId);
        const rings = components(geometry);
        parts += rings.length;
        for (const poly of rings) for (const n of poly) edges += n;
        instances++;
        return [
          p.id,
          p.overlayId ?? null,
          lineage,
          rings,
          hash(JSON.stringify(geometry)),
        ];
      },
    );
    const inputs = base.map(({ properties: p }) => {
      const row = p.row!;
      tracked.add(row);
      baseIds.set(p.id, p.name);
      const refs = references.get(row) ?? [];
      const targets = current
        .filter(
          ({ properties: r }) =>
            r.replaces.includes(p.id) || r.replaces.includes(p.wikidata),
        )
        .map((r) => r.properties.id);
      const members = p.group?.members ?? [];
      if (!refs.length) {
        hidden++;
        ok(
          (members.length &&
            p.group?.residual?.length === 0 &&
            members.every((m) => base.some((f) => f.properties.row === m))) ||
            current.some(
              (f) => targets.includes(f.properties.id) && !f.geometry,
            ),
          "Unexplained omission " + [row, p.name, start, view],
        );
      }
      return [row, p.id, refs, targets, members];
    });
    for (const f of current) used.add(f.properties.id);
    const slice = { start, end: end === 0 ? -1 : end, view };
    slices.push(slice);
    data.push(
      JSON.stringify({
        ...slice,
        file,
        choices,
        recipes: current.map((f) => f.properties.id),
        inputs,
        output,
      }),
    );
  }
  deepStrictEqual(used, new Set(recipes.map((f) => f.properties.id)));
  deepStrictEqual(
    tracked,
    new Set(index.flatMap((e) => e.active.map((p) => p.row))),
  );
  deepStrictEqual(
    tracked,
    new Set(
      source
        .filter(
          (f) =>
            f.properties.to >= SLIDER_MIN_YEAR &&
            f.properties.from <= SLIDER_MAX_YEAR,
        )
        .map((f) => f.properties.row),
    ),
  );
  const years = checkYears(slices, state);
  const payload = data.join("\n") + "\n";
  const summary = {
    source: hash(raw),
    inventory: hash(payload),
    years,
    epochs: index.length,
    views: slices.length,
    defaults: slices.filter((s) => s.view === "default").length,
    recipes: used.size,
    sourceRows: tracked.size,
    excluded: source
      .filter((f) => !tracked.has(f.properties.row))
      .map((f) => f.properties),
    baseIds: baseIds.size,
    visibleIds: visible.size,
    baseOnly: Object.fromEntries(
      [...baseIds].filter(([id]) => !visible.has(id)),
    ),
    visibleOnly: Object.fromEntries(
      [...visible].filter(([id]) => !baseIds.has(id)),
    ),
    hidden,
    instances,
    parts,
    edges,
  };
  mkdirSync("coverage/boundaries", { recursive: true });
  writeFileSync("coverage/boundaries/inventory.jsonl", payload);
  writeFileSync(
    path + "inventory.json",
    JSON.stringify(summary, null, 2) + "\n",
  );
  console.log(summary);
}
