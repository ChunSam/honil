import { expect, test } from "vitest";
import {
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
