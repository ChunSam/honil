import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { toPolities } from "../src/data/loader";
import {
  applyDisplayCuts,
  markDisplayCuts,
  withoutSea500,
} from "../src/data/display-cuts";
import clip from "polygon-clipping";
import cuts from "../data-src/display-cuts.json";
it("restores two vertices, trims only Bagan part 2 and leaves both sources available", () => {
  const rows = toPolities(
    JSON.parse(readFileSync("public/data/base/1046.topojson", "utf8")),
  ).filter((f) => [3923, 3936, 4265].includes(f.properties.row!));
  const original = structuredClone(rows);
  const shape = (r: typeof rows, id: number) =>
    r.find((f) => f.properties.row === id)!.geometry
      .coordinates as clip.MultiPolygon;
  const active = cuts.find((r) => r.id === "bagan-chandra-1046");
  expect(active).toBeDefined();
  for (const y of [1045, 1046, 1055, 1056])
    for (const preview of [false, true]) {
      const selected = markDisplayCuts(rows, y, preview);
      const out = applyDisplayCuts(selected);
      const a = shape(out, 4265),
        b = shape(rows, 4265);
      expect(clip.intersection(shape(out, 3923), shape(out, 3936))).toEqual([]);
      expect(clip.intersection(a, shape(out, 3936)).length).toBe(
        y >= 1046 && y <= 1055 && (preview || active!.reviewed) ? 0 : 1,
      );
      expect(a.filter((_, i) => i !== 2)).toEqual(b.filter((_, i) => i !== 2));
      expect(applyDisplayCuts(withoutSea500(selected))).toEqual(rows);
    }
  expect(rows).toEqual(original);
});
