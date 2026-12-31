import type { FeatureCollection, Polygon } from "geojson";
import { expect, test, vi } from "vitest";
import { landTopology } from "../scripts/build-land";
import { feature } from "topojson-client";
import { loadLand } from "../src/data/loader";

test("land survives conversion and loading with holes and no source attributes", async () => {
  const coordinates = [
    [
      [0, 0],
      [0, 10],
      [10, 10],
      [10, 0],
      [0, 0],
    ],
    [
      [2, 2],
      [4, 2],
      [4, 4],
      [2, 4],
      [2, 2],
    ],
  ];
  const topology = await landTopology({
    type: "FeatureCollection",
    features: [
      {
        type: "Feature",
        properties: { featurecla: "Land" },
        geometry: { type: "Polygon", coordinates },
      },
    ],
  });
  const result = feature(
    topology,
    topology.objects.land,
  ) as unknown as FeatureCollection<Polygon>;
  const land = result.features;
  expect(land).toHaveLength(1);
  expect(land[0].properties).toEqual({});
  expect(
    land[0].geometry.coordinates.map((ring: number[][]) => ring.length),
  ).toEqual([5, 5]);
});
test("retries a failed coast overview and then keeps it", async () => {
  const atlas = { overview: Array(648).fill(0), detail: [] };
  const fetch = vi
    .fn()
    .mockResolvedValueOnce(new Response(null, { status: 503 }))
    .mockResolvedValueOnce(Response.json(atlas));
  vi.stubGlobal("fetch", fetch);
  vi.stubEnv("BASE_URL", "/honil/");
  try {
    await expect(loadLand()).rejects.toThrow("503");
    expect(await loadLand()).toEqual(atlas);
    expect(await loadLand()).toEqual(atlas);
    expect(fetch.mock.calls).toEqual([
      ["/honil/data/base/coast.json"],
      ["/honil/data/base/coast.json"],
    ]);
  } finally {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  }
});

test("keeps islands and both banks in the water mesh", async () => {
  const { coastalTiles } = await import("../scripts/coastal-tiles");
  const { default: clip } = await import("polygon-clipping");
  const tiles = coastalTiles(
    [
      [
        [
          [0.1, 0.1],
          [0.1, 0.2],
          [0.2, 0.2],
          [0.2, 0.1],
          [0.1, 0.1],
        ],
      ],
    ],
    [0, 0, 1, 1],
  );
  expect(tiles.water.length).toBeGreaterThan(1);
  expect(clip.intersection(tiles.water, tiles.land)).toEqual([]);
  expect(tiles.land[0][0]).toContainEqual([0.1, 0.1]);
});

test("keeps whole small islands across the outlet window and closes rotated rings", async () => {
  const { overviewRing } = await import("../scripts/build-land");
  const ring: [number, number][] = [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
    [0, 0],
  ];
  expect(overviewRing(ring, new Set(), [[0.5, 0, 2, 2]])).toEqual(ring);
  expect(overviewRing(ring, new Set(), [])).toEqual([]);
  expect(overviewRing(ring, new Set(["1,0", "1,1", "0,1"]), [])).toEqual([
    [1, 0],
    [1, 1],
    [0, 1],
    [1, 0],
  ]);
});
