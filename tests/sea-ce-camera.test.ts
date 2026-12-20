import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { toPolities } from "../src/data/loader";

import { displayBorders } from "../src/globe/border-display";
import { shoreFit, isLand } from "../src/globe/shore-fit";
import clip, { type MultiPolygon } from "polygon-clipping";
const read = (p: string) =>
  JSON.parse(readFileSync("public/data/" + p, "utf8"));
it("reconstructs the pre-repair overlap for the camera comparison", async () => {
  const { beforeSeaCE } = await import("../scripts/boundaries/sea-ce-camera");
  const atlas = read("base/coast.json");
  const base = toPolities(read("base/207.topojson"));
  const old = shoreFit(displayBorders(beforeSeaCE(base)), (x, y) =>
    isLand(atlas, x, y),
  );
  const shape = (id: string) =>
    old.find((r) => r.properties.id === id)!.geometry
      .coordinates as MultiPolygon;
  expect(
    clip.intersection(shape("Q216786"), shape("Q867782")).length,
  ).toBeGreaterThan(0);
});
