import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import {
  correctSource,
  dropSpikes,
  restoreSwappedNames,
  selectPolities,
  partitionEpochs,
  epochTopology,
} from "../scripts/build-epochs";

const feature = {
  type: "Feature" as const,
  properties: {
    Type: "POLITY",
    Name: "North & South",
    FromYear: -4,
    ToYear: 2,
    Wikidata: "Q123",
    Wikipedia: "North_and_South",
    Area: 100,
  },
  geometry: {
    type: "Polygon" as const,
    coordinates: [
      [
        [0, 0],
        [0, 1],
        [1, 0],
        [0, 0],
      ],
    ],
  },
};

test("only POLITY features survive, with geometry and selected properties", () => {
  const other = (Type: string) => ({
    ...feature,
    properties: { ...feature.properties, Type },
  });
  expect(
    selectPolities([other("RELATION"), feature, other("UNKNOWN")]),
  ).toEqual([
    {
      type: "Feature",
      geometry: feature.geometry,
      properties: {
        row: 1,
        id: "Q123",
        name: "North & South",
        from: -4,
        to: 2,
        polityFrom: -4,
        polityTo: 2,
        wikidata: "Q123",
        wikipedia: "North_and_South",
      },
    },
  ]);
});

test.each(["", null, undefined])(
  "missing Wikidata (%s) uses a stable name slug",
  (Wikidata) => {
    const [polity] = selectPolities([
      { ...feature, properties: { ...feature.properties, Wikidata } },
    ]);
    expect(polity.properties).toMatchObject({
      id: "north-south",
      wikidata: "",
    });
  },
);

test("partition includes exactly the active features, even across zero and gaps", () => {
  const a = { from: -4, to: 0 };
  const b = { from: 0, to: 1 };
  const c = { from: 3, to: 3 };
  expect([...partitionEpochs([b, a, c])]).toEqual([
    { start: -4, end: -1, file: "-4.topojson", active: [a] },
    { start: 0, end: 0, file: "0.topojson", active: [b, a] },
    { start: 1, end: 1, file: "1.topojson", active: [b] },
    { start: 2, end: 2, file: "2.topojson", active: [] },
    { start: 3, end: 3, file: "3.topojson", active: [c] },
  ]);
});

test("clip epochs to both slider limits without changing source dates", () => {
  const span = { from: -3100, to: 2030 };
  const first = { from: -3200, to: -3000 };
  const last = { from: 2024, to: 2100 };
  expect([...partitionEpochs([span, first, last])]).toEqual([
    { start: -3000, end: -3000, file: "-3000.topojson", active: [span, first] },
    { start: -2999, end: 2023, file: "-2999.topojson", active: [span] },
    { start: 2024, end: 2024, file: "2024.topojson", active: [span, last] },
  ]);
  expect(span).toEqual({ from: -3100, to: 2030 });
});

test("epoch topology drops unused arcs and preserves shared and reversed references", () => {
  const arcs = [[[0, 0]], [[1, 1]], [[2, 2]]];
  const properties = selectPolities([feature])[0].properties;
  const polygon = { type: "Polygon" as const, properties, arcs: [[2]] };
  const islands = {
    type: "MultiPolygon" as const,
    properties,
    arcs: [[[~2]], [[1]]],
  };
  const transform: import("topojson-specification").Transform = {
    scale: [1, 1],
    translate: [0, 0],
  };
  expect(epochTopology({ arcs, transform }, [polygon, islands])).toEqual({
    type: "Topology",
    transform,
    arcs: [arcs[2], arcs[1]],
    objects: {
      polities: {
        type: "GeometryCollection",
        geometries: [
          { ...polygon, arcs: [[0]] },
          { ...islands, arcs: [[[~0]], [[1]]] },
        ],
      },
    },
  });
  expect(polygon.arcs).toEqual([[2]]);
});

test("all border rows share their ID's full span, including fallback slugs", () => {
  function row(
    Wikidata: string,
    Name: string,
    FromYear: number,
    ToYear: number,
    Type = "POLITY",
  ) {
    return {
      ...feature,
      properties: {
        ...feature.properties,
        Wikidata,
        Name,
        FromYear,
        ToYear,
        Type,
      },
    };
  }
  const rows = selectPolities([
    row("Q1", "A", 4, 9),
    row("", "North & South", -3, 1),
    row("Q1", "B", -8, 2),
    row("", "north south", 2, 6),
    row("Q1", "A", -20, 20, "RELATION"),
  ]);
  expect(
    rows.map(({ properties: p }) => [p.id, p.polityFrom, p.polityTo]),
  ).toEqual([
    ["Q1", -8, 9],
    ["north-south", -3, 6],
    ["Q1", -8, 9],
    ["north-south", -3, 6],
  ]);
});
import { polityTopology } from "../scripts/build-epochs";
import { feature as decode } from "topojson-client";
test("preserves both directions of a shared, detailed frontier and a small island", async () => {
  const edge = Array.from({ length: 101 }, (_, i) => [
    10 + (i % 2) * 0.00013,
    30 + i / 100,
  ]);
  const island = [
    [10.5, 30.5],
    [10.5, 30.5003],
    [10.5003, 30.5],
    [10.5, 30.5],
  ];
  const input = selectPolities(
    [
      [[...edge, [9, 31], [9, 30], edge[0]]],
      [[...edge.slice().reverse(), [11, 30], [11, 31], edge.at(-1)!]],
    ].map((coordinates, i) => ({
      ...feature,
      geometry: {
        type: "MultiPolygon" as const,
        coordinates: i ? [coordinates, [island]] : [coordinates],
      },
    })),
  );
  const t = await polityTopology(input);
  const layer = t.objects.polities;
  if (layer.type !== "GeometryCollection") throw Error("missing collection");
  const [left, right] = decode(t, layer).features.map((f) => f.geometry);
  const border = (g: typeof left) => {
    if (g.type !== "Polygon" && g.type !== "MultiPolygon") throw Error();
    const points = (g.type === "Polygon" ? g.coordinates : g.coordinates[0])[0];
    return points
      .filter(([x]) => Math.abs(x - 10) < 0.001)
      .slice(0, 101)
      .sort((a, b) => a[1] - b[1]);
  };
  const a = border(left);
  expect(a).toEqual(border(right));
  expect(a.length).toBe(edge.length);
  for (const [i, p] of a.entries())
    expect(Math.hypot(p[0] - edge[i][0], p[1] - edge[i][1])).toBeLessThan(
      0.00001,
    );
  expect(right.type === "MultiPolygon" && right.coordinates.length).toBe(2);
});
import { obsoleteEpochs } from "../scripts/build-epochs";
test("rebuilding borders never removes shared coast and sea assets", () => {
  expect(
    obsoleteEpochs(
      [
        "-100.topojson",
        "1815.topojson",
        "land.topojson",
        "coast",
        "coast.json",
        "seas.json",
        "epochs.json",
      ],
      [{ file: "1815.topojson" }],
    ),
  ).toEqual(["-100.topojson"]);
});

test("restores the 1895-1897 names that the source swaps", () => {
  const row = (Name: string, x: number, FromYear = 1895, ToYear = 1897) => ({
    type: "Feature" as const,
    geometry: {
      type: "Polygon" as const,
      coordinates: [
        [
          [x, 0],
          [x + 1, 0],
          [x, 1],
          [x, 0],
        ],
      ],
    },
    properties: { Type: "POLITY", Name, FromYear, ToYear, Wikipedia: Name },
  });
  const names = (list: ReturnType<typeof row>[]) =>
    restoreSwappedNames(list).map(
      ({ geometry, properties }) =>
        properties.Name +
        " " +
        (geometry.type === "Polygon" && geometry.coordinates[0][0][0]),
    );
  const other = row("Qajar Dynasty", 50, 1898, 1914);
  expect(
    names([row("Qajar Dynasty", 105), row("Dutch East Indies", 44), other]),
  ).toEqual(["Dutch East Indies 105", "Qajar Dynasty 44", "Qajar Dynasty 50"]);
  // The parent outline is the sum of its members again.
  const [, , parent] = restoreSwappedNames([
    row("Qajar Dynasty", 105),
    row("Dutch East Indies", 44),
    row("(Netherlands)", 44),
    row("Netherlands", 5, 1890, 1914),
  ]);
  const shape = parent.geometry as unknown as { coordinates: number[][][][] };
  expect(shape.coordinates.map((p) => p[0][0][0])).toEqual([5, 105]);
  // A corrected source release must not be swapped back.
  expect(
    names([row("Qajar Dynasty", 44), row("Dutch East Indies", 105)]),
  ).toEqual(["Qajar Dynasty 44", "Dutch East Indies 105"]);
});

test("ships 1895 with Iran under the Qajars alone", () => {
  const topology = JSON.parse(
    readFileSync("public/data/base/1895.topojson", "utf8"),
  );
  const [layer] = Object.values(topology.objects) as {
    geometries: {
      properties: { name: string; group?: { residual?: number[][][][] } };
    }[];
  }[];
  const parent = layer.geometries.find(
    (g) => g.properties.name === "(Netherlands)",
  )!;
  const east = (parent.properties.group?.residual ?? []).filter(([ring]) =>
    ring.some(([x]) => x > 44 && x < 64),
  );
  expect(east).toEqual([]);
});

test("drops the listed spikes and nothing else", () => {
  const tip = [77.75451, 30.45476];
  const ring = [[75, 32], [76, 31.6], tip, [76.9, 31], [76, 30], [75, 32]];
  const row = (Name: string, FromYear: number, ToYear: number) => ({
    geometry: { type: "Polygon" as const, coordinates: [ring] },
    properties: { Name, FromYear, ToYear },
  });
  const rows = [
    row("Mughal Empire", 1744, 1747),
    row("Mughal Empire", 1757, 1760),
    row("Afsharid Empire", 1744, 1747),
  ];
  const [a, b, c] = dropSpikes(rows);
  expect(a.geometry.coordinates).toEqual([ring.filter((p) => p !== tip)]);
  expect(b).toBe(rows[1]);
  expect(c).toBe(rows[2]);
  expect(correctSource(rows)).toEqual([a, b, c]);
});
