import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import clip from "polygon-clipping";
import { toPolities } from "../src/data/loader";
import { applyDisplayCuts } from "../src/data/display-cuts";
import nodes from "../src/data/east-500-nodes.json";
it("restores the shared vertices on the Karkota boundary without changing the input", () => {
  const rows = toPolities(
    JSON.parse(readFileSync("public/data/base/661.topojson", "utf8")),
  ).filter((f) => [2366, 2393].includes(f.properties.row!));
  const old = JSON.stringify(rows);
  const out = applyDisplayCuts(rows);
  const [a, b] = out.map((f) => f.geometry.coordinates as clip.MultiPolygon);
  expect(clip.intersection(a, b)).toEqual([]);
  expect(JSON.stringify(rows)).toBe(old);
  for (const [, , x, y] of nodes.filter((r) => r[0] === 2393))
    for (const f of out)
      expect(JSON.stringify(f.geometry.coordinates)).toContain(
        JSON.stringify([x, y]),
      );
  expect(applyDisplayCuts(rows.slice(0, 1))).toEqual(rows.slice(0, 1));
});
import { withoutMedievalNodes } from "../src/data/display-cuts";
it("can replay the old quantized boundary without affecting the live display", () => {
  const rows = toPolities(
    JSON.parse(readFileSync("public/data/base/661.topojson", "utf8")),
  ).filter((f) => [2366, 2393].includes(f.properties.row!));
  expect(applyDisplayCuts(withoutMedievalNodes(rows))).toEqual(rows);
  expect(applyDisplayCuts(rows)).not.toEqual(rows);
});
