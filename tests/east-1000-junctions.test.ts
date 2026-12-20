import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { toPolities } from "../src/data/loader";
import {
  applyDisplayCuts,
  withoutMedievalNodes,
} from "../src/data/display-cuts";
import clip from "polygon-clipping";
it.each([
  [1056, 4280, 4303],
  [1072, 4458, 4303],
  [1220, 5264, 5271],
])(
  "restores shared junctions at %i without mutating either source",
  (year, a, b) => {
    const rows = toPolities(
      JSON.parse(
        readFileSync("public/data/base/" + year + ".topojson", "utf8"),
      ),
    ).filter((f) => [a, b].includes(f.properties.row!));
    const before = structuredClone(rows);
    const hit = (r: typeof rows) =>
      clip.intersection(
        r[0].geometry.coordinates as clip.MultiPolygon,
        r[1].geometry.coordinates as clip.MultiPolygon,
      );
    expect(hit(rows).length).toBeGreaterThan(0);
    expect(hit(applyDisplayCuts(rows))).toEqual([]);
    expect(applyDisplayCuts(withoutMedievalNodes(rows))).toEqual(rows);
    for (const row of rows) expect(applyDisplayCuts([row])).toEqual([row]);
    expect(rows).toEqual(before);
  },
);
