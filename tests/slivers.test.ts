import { expect, it } from "vitest";
import { mergeYear } from "../src/data/merge";
import type { PolityFeature } from "../src/data/loader";
import { geoIdentity, geoPath } from "d3-geo";
import { existsSync, readFileSync } from "node:fs";
import { toPolities } from "../src/data/loader";
import clipping from "polygon-clipping";

it.skipIf(!existsSync("public/data/base/-750.topojson"))(
  "keeps the original Xu side of the Teng border without changing coverage",
  () => {
    const load = (file: string) =>
      JSON.parse(readFileSync("public/data/base/" + file, "utf8"));
    const base = toPolities(load("-750.topojson"));
    const rows = base.filter((f) => [156, 166].includes(f.properties.row!));
    const coords = (f: PolityFeature) =>
      f.geometry.coordinates as clipping.MultiPolygon;
    const [a, b] = rows.map(coords);
    expect(rows).toHaveLength(2);
    // With the original vertices the two fills already meet before clipping.
    expect(clipping.intersection(a, b)).toEqual([]);
    const result = mergeYear(rows, [], -750, null);
    const [c, d] = result.map(coords);
    expect(clipping.intersection(c, d)).toEqual([]);
    const change = clipping.xor(clipping.union(a, b), clipping.union(c, d));
    expect(
      geoPath(geoIdentity()).area({
        type: "MultiPolygon",
        coordinates: change,
      }),
    ).toBeLessThan(1e-10);
    expect(d).toBe(b);
    expect(c).toBe(a);
    expect(mergeYear([rows[0]], [], -750, null)[0]).toBe(rows[0]);
    expect(
      mergeYear(
        rows.map((f) => ({
          ...f,
          properties: { ...f.properties, row: undefined },
        })),
        [],
        -750,
        null,
      ).map(coords),
    ).toEqual([a, b]);
  },
);
