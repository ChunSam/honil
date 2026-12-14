import { expect, test, vi } from "vitest";
import { landTopology } from "../scripts/build-land";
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
  const fetch = vi.fn().mockResolvedValue(Response.json(topology));
  vi.stubGlobal("fetch", fetch);
  vi.stubEnv("BASE_URL", "/honil/");
  try {
    const land = await loadLand();
    expect(fetch).toHaveBeenCalledWith("/honil/data/base/land.topojson");
    expect(land).toHaveLength(1);
    expect(land[0].properties).toEqual({});
    expect(land[0].geometry.coordinates.map((ring) => ring.length)).toEqual([
      5, 5,
    ]);
  } finally {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  }
});
