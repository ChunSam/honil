import { expect, it } from "vitest";
import { buildRivers } from "../scripts/build-geography";
import recipes from "../data-src/rivers.json";
const row = {
  properties: { name_en: "Han", rivernum: 626 },
  geometry: {
    type: "MultiLineString",
    coordinates: [
      [
        [1, 1],
        [2, 2],
        [3, 3],
      ],
      [
        [5, 5],
        [6, 6],
      ],
    ],
  },
};
const recipe = { ...recipes[0], segments: [[0, 626]] };
it("retains island channels and coast gaps at both scales and anchors on the line", () => {
  const [r] = buildRivers([row], [recipe]);
  expect(r.lines).toEqual(row.geometry.coordinates);
  expect(r.simple).toEqual([
    [
      [1, 1],
      [3, 3],
    ],
    [
      [5, 5],
      [6, 6],
    ],
  ]);
  expect(r.lines.flat()).toContainEqual([r.lng, r.lat]);
});
it("rejects missing, mismatched or invalid segments", () => {
  for (const rows of [
    [],
    [{ ...row, properties: { name_en: "Han", rivernum: 3 } }],
    [
      {
        ...row,
        geometry: {
          type: "LineString",
          coordinates: [
            [1, 91],
            [2, 90],
          ],
        },
      },
    ],
  ])
    expect(() => buildRivers(rows, [recipe])).toThrow();
});
it("rejects duplicate IDs, empty or mislabeled geometry", () => {
  for (const changes of [
    { id: "gongju" },
    { segments: [] },
    { rank: 0 },
    { ko: "" },
  ])
    expect(() => buildRivers([row], [{ ...recipe, ...changes }])).toThrow();
});

it("keeps small bends and verifies each named delta branch", () => {
  const bent = {
    ...row,
    geometry: {
      type: "LineString",
      coordinates: [
        [1, 1],
        [2, 2.01],
        [3, 3],
      ],
    },
  };
  const limb = {
    properties: { name_en: "Branch", rivernum: 9 },
    geometry: {
      type: "LineString",
      coordinates: [
        [3, 3],
        [4, 4],
      ],
    },
  };
  const withBranch = {
    ...recipe,
    branches: [{ row: 1, num: 9, name: "Branch" }],
  };
  const [river] = buildRivers([bent, limb], [withBranch]);
  expect(river.lines).toEqual([
    bent.geometry.coordinates,
    limb.geometry.coordinates,
  ]);
  expect(river.simple).toEqual(river.lines);
  expect(() => buildRivers([bent, row], [withBranch])).toThrow();
});

it("bounds the display-only link and leaves source endpoints intact", async () => {
  const { connectOutlet } = await import("../scripts/coastal-tiles");
  const line = [
    [0, 0],
    [0.999, 0],
  ];
  const sea: import("polygon-clipping").MultiPolygon = [
    [
      [
        [1, -1],
        [2, -1],
        [2, 1],
        [1, 1],
        [1, -1],
      ],
    ],
  ];
  expect(connectOutlet(sea, line, -1, 0.2)).toEqual([
    [
      [0.999, 0],
      [1, 0],
    ],
  ]);
  expect(line).toHaveLength(2);
  expect(() => connectOutlet(sea, line, -1, 0.1)).toThrow();
  expect(
    connectOutlet(
      sea,
      [
        [1, 0],
        [1.5, 0],
      ],
      -1,
      1,
    ),
  ).toEqual([]);
});
