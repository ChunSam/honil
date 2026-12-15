// Run after build:data.
// Optional first argument: directory of pre-change base files.
import clipping from "polygon-clipping";
import { geoArea, geoIdentity, geoPath } from "d3-geo";
import { readFileSync } from "node:fs";
import { deepStrictEqual, ok } from "node:assert/strict";
import { toPolities, type PolityFeature } from "../src/data/loader.ts";
import { runtimeOverlays, mergeYear } from "../src/data/merge.ts";
import { activeGroups, type Theory } from "../src/data/theories.ts";

const read = (file: string) => JSON.parse(readFileSync(file, "utf8"));
const dir = "public/data/";
const overlays = runtimeOverlays(
  read(dir + "overlay/east-asia.geojson").features,
  false,
);
const theories: Theory[] = read(dir + "theories.json");

const planar = geoPath(geoIdentity());
let maxOverlayOverlapKm2 = 0;
let maxUnionDifferenceKm2 = 0;
let epochs = 0,
  frames = 0;
const coords = (f: PolityFeature) =>
  f.geometry.coordinates as clipping.Polygon | clipping.MultiPolygon;
// Conservative km² bound for planar differences, including numerical slivers.
// Translate to the first vertex to avoid cancellation at large longitudes.
function bound(parts: clipping.MultiPolygon) {
  let total = 0;
  for (const [ring] of parts) {
    const [[x, y]] = ring;
    let twice = 0;
    for (let i = 1; i < ring.length; i++) {
      const [a, b] = ring[i - 1],
        [c, d] = ring[i];
      twice += (a - x) * (d - y) - (b - y) * (c - x);
    }
    total += (Math.abs(twice) / 2) * 12500;
  }
  return total;
}
for (const { file, start, end } of read(dir + "base/epochs.json")) {
  epochs++;
  const base = toPolities(read(dir + "base/" + file));
  const full = base.map((f) => ({
    ...f,
    properties: { ...f.properties, group: undefined },
  }));
  if (process.argv[2]) {
    const old = toPolities(read(process.argv[2] + "/" + file));
    deepStrictEqual(
      old.map((f) => f.geometry),
      base.map((f) => f.geometry),
    );
  }
  const cuts = [
    ...new Set<number>([
      start,
      ...[...overlays.map((f) => f.properties), ...theories]
        .flatMap((p) => [
          p.from,
          p.to + 1,
          ...("wholePartsThrough" in p && p.wholePartsThrough !== undefined
            ? [p.wholePartsThrough + 1]
            : []),
        ])
        .filter((y) => y > start && y <= end),
    ]),
  ].sort((a, b) => a - b);
  function check(year: number, choices: Theory[] | null) {
    const recipes = choices ? overlays : [];
    const ids = new Set(choices?.map((t) => t.id));
    const before = mergeYear(full, recipes, year, ids);
    const after = mergeYear(base, recipes, year, ids);
    // Class d includes relabel and clip-only outputs. Measure even contacts
    // below the panel threshold, independently of the runtime bounds check.
    for (const fill of after.filter((f) => f.properties.source === "overlay")) {
      const [[x, y], [u, v]] = planar.bounds(fill);
      for (const other of after) {
        if (other.properties.source !== "cliopatria") continue;
        const [[a, b], [c, d]] = planar.bounds(other);
        if (a >= u || b >= v || c <= x || d <= y) continue;
        const overlap = bound(
          clipping.intersection(coords(fill), coords(other)),
        );
        ok(
          overlap < 1e-6,
          `${year} ${fill.properties.name} × ${other.properties.name}: ${overlap} km²`,
        );
        maxOverlayOverlapKm2 = Math.max(maxOverlayOverlapKm2, overlap);
      }
    }
    const groups = before.filter((f) => /^\(.*\)$/.test(f.properties.name));
    const ordinary = before.filter((f) => !groups.includes(f));
    frames++;
    const identity = (f: PolityFeature) => [
      f.properties.id,
      f.properties.row,
      f.geometry,
    ];
    deepStrictEqual(
      ordinary.map(identity),
      after.filter((f) => !f.properties.group).map(identity),
    );
    // Reconstruct the expected cut from full direct children. By induction
    // each child is covered by its residual and its own children. Summing
    // symmetric differences bounds both loss and gain in the global union.
    let difference = 0;
    for (const g of groups) {
      const row = g.properties.row;
      const r = after.find((f) => f.properties.row === row);
      const members = after.filter((f) =>
        f.properties.parents?.some((p) => p.properties.row === row),
      );
      const group = base.find((f) => f.properties.row === row)?.properties
        .group;
      ok(group?.residual, "unresolved " + g.properties.name);
      const parts = r ? coords(r) : [];
      const direct = group.members;
      const children = before
        .filter((f) =>
          (f.properties.lineage ?? [f.properties.row]).some(
            (i) => i !== undefined && direct.includes(i),
          ),
        )
        .map(coords);
      const uncovered = clipping.difference(coords(g), ...children);
      difference += bound(clipping.xor(uncovered, parts));
      if (r) {
        ok(
          geoArea(r.geometry) <=
            Math.min(2 * Math.PI, geoArea(g.geometry) + 1e-12),
        );
      }
      if (!choices)
        for (const y of [946, 1431, 1800, 2000])
          if (start <= y && y <= end) {
            console.log(y, g.properties.name, {
              members: members.length,
              sphericalKm2: r ? geoArea(r.geometry) * 6371 ** 2 : 0,
            });
            if (y === 946 && g.properties.name.startsWith("(Five Dynasties"))
              ok(members.length === 8 && r);
          }
    }
    maxUnionDifferenceKm2 = Math.max(maxUnionDifferenceKm2, difference);
  }
  check(start, null);
  for (const y of cuts) {
    let sets: Theory[][] = [[]];
    for (const group of activeGroups(theories, y, overlays))
      sets = sets.flatMap((s) => group.map((t) => [...s, t]));
    for (const s of sets) check(y, s);
  }
}
console.log({ epochs, frames, maxUnionDifferenceKm2, maxOverlayOverlapKm2 });
ok(epochs === 506 && maxUnionDifferenceKm2 < 0.001);
