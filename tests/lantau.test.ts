import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { assemble, type Anchor, type Point } from "../scripts/overlay/assemble";
import { activeOverlays, runtimeOverlays } from "../src/data/merge";
it("uses only the pinned closed land polygon without borrowing a nearby coast", () => {
  const ring: Point[] = [
    [0, 0],
    [1, 1],
    [1, 0],
    [0, 0],
  ];
  const anchors: Anchor[] = [
    {
      kind: "island",
      layer: "land",
      name_ko: "섬",
      source: "https://example.org",
      index: 0,
      sha256: createHash("sha256").update(JSON.stringify(ring)).digest("hex"),
    },
    { kind: "coast" },
  ];
  const layers = { rivers: [], coasts: [ring] };
  expect(() => assemble(anchors, {}, layers)).toThrow();
  expect(() =>
    assemble(anchors, {}, { ...layers, land: [[ring, ring]] }),
  ).toThrow();
  expect(
    assemble(anchors, {}, { ...layers, land: [[ring]], coasts: [] }).ring,
  ).toEqual(ring);
});
it("includes approved Lantau supplements in production and excludes disputed transition years", () => {
  const rows = ["qin-210", "nanyue-204", "han-110"].map((s) =>
    JSON.parse(
      readFileSync("data-src/overlay/" + s + "-bce-lantau.json", "utf8"),
    ),
  );
  expect(runtimeOverlays(rows, false)).toHaveLength(3);
  for (let y = -215; y <= 1; y++) {
    const id =
      y >= -210 && y <= -207
        ? "Q7183"
        : y >= -204 && y <= -112
          ? "Q827040"
          : y >= -110 && y <= -1
            ? "Q7209"
            : null;
    expect(
      activeOverlays(rows, y, null).map((r) => r.properties.wikidata),
    ).toEqual(id ? [id] : []);
  }
});
import { shoreFit } from "../src/globe/shore-fit";
import type { PolityFeature } from "../src/data/loader";
it("keeps the mainland fit fixed when the coastline is split by an island", () => {
  const ring = [
    [0, 0],
    [1, 0],
    [1, -1],
    [0, -1],
    [0, 0],
  ];
  const shape = (r: number[][], cut = false) =>
    ({
      type: "Feature",
      geometry: { type: "Polygon", coordinates: [r] },
      properties: {
        source: "cliopatria",
        ...(cut ? { coastParents: [ring] } : {}),
      },
    }) as PolityFeature;
  const coast = (x: number, y: number) => x > 0.12 && x < 0.38 && y < 0.06;
  const draw = (f: PolityFeature) =>
    (shoreFit([f], coast)[0].geometry.coordinates[0] as number[][]).filter(
      ([x, y]) => x > 0 && x < 0.5 && y > 0,
    );
  const fitted = draw(shape(ring));
  expect(fitted.length).toBeGreaterThan(0);
  expect(
    draw(
      shape(
        [
          [0, 0],
          [0.633, 0],
          [0.633, -0.05],
          [0.69, -0.05],
          [0.69, 0],
          ...ring.slice(1),
        ],
        true,
      ),
    ),
  ).toEqual(fitted);
});
