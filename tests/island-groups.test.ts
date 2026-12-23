import { existsSync, readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import source from "../data-src/island-groups.json";
import built from "../src/data/island-groups.json";
import { inRing } from "../scripts/island-groups";
import { epochs } from "../scripts/remaining/fingerprint";
import {
  fillIslandGroups,
  groupNotes,
  islandGroupVersions,
  markIslandGroups,
  setIslandGroups,
  type IslandGroups,
} from "../src/data/island-groups";
import { toPolities, type PolityFeature } from "../src/data/loader";
import { mergeDisplayYear } from "../src/data/merge";

const ring = [
  [5, 6],
  [6, 6],
  [6, 5],
  [5, 6],
];
const groups = (reviewed: boolean): IslandGroups => ({
  coast: "https://example.org",
  groups: [
    {
      id: "test",
      name_ko: "시험 군도",
      sources: ["https://example.org"],
      confidence: 1,
      reviewed,
      spans: [
        { from: 1800, to: 1849, owner: "A", islands: ["1"], replaces: [] },
        { from: 1850, to: 1913, owner: "B", islands: ["1"], replaces: [] },
      ],
    },
  ],
  rings: { "1": ring },
});
const row = (id: string) =>
  ({
    type: "Feature",
    geometry: { type: "Polygon", coordinates: [[[0, 0]]] },
    properties: { id, source: "cliopatria" },
  }) as unknown as PolityFeature;
afterEach(() => setIslandGroups());

describe("island groups", () => {
  it("adds an island to the owner of the year only", () => {
    setIslandGroups(groups(true));
    const at = (year: number) =>
      fillIslandGroups(markIslandGroups([row("A"), row("B")], year)).map(
        (f) => f.geometry.type,
      );
    expect(at(1849)).toEqual(["MultiPolygon", "Polygon"]);
    expect(at(1850)).toEqual(["Polygon", "MultiPolygon"]);
    expect(at(1799)).toEqual(["Polygon", "Polygon"]);
    expect(at(1914)).toEqual(["Polygon", "Polygon"]);
  });
  it("swaps a rough piece for the island outline", () => {
    const next = groups(true);
    next.groups[0].spans[0].replaces = ["0,0,0,0"];
    setIslandGroups(next);
    const [a] = fillIslandGroups(markIslandGroups([row("A")], 1818));
    expect(a.geometry.coordinates).toEqual([[ring]]);
  });
  it("gives up the rough piece in every row of the owner", () => {
    const next = groups(true);
    next.groups[0].spans[0].replaces = ["0,0,0,0"];
    setIslandGroups(next);
    const second = row("A");
    second.geometry = {
      type: "MultiPolygon",
      coordinates: [[[[0, 0]]], [[[9, 9]]]],
    };
    const [a, b] = fillIslandGroups(markIslandGroups([row("A"), second], 1818));
    expect(a.geometry.coordinates).toEqual([[ring]]);
    expect(b.geometry.coordinates).toEqual([[[[9, 9]]]]);
  });
  it("gives the rest of an island to the row of the owner beside it", () => {
    const next = groups(true);
    const rest = [
      [4.00003, 1],
      [4.00003, 3],
      [5, 3],
      [5, 1],
      [4.00003, 1],
    ];
    next.groups[0].spans[0].islands = ["7-1"];
    next.rings = { "7-1": rest };
    setIslandGroups(next);
    const second = row("A");
    second.geometry = {
      type: "Polygon",
      coordinates: [
        [
          [0, 0],
          [0, 4],
          [4, 4],
          [4, 0],
          [0, 0],
        ],
      ],
    };
    const far = row("A");
    far.geometry = { type: "Polygon", coordinates: [ring] };
    const [a, b] = fillIslandGroups(markIslandGroups([far, second], 1818));
    expect(a.geometry).toEqual(far.geometry);
    expect(b.geometry.coordinates).toHaveLength(2);
  });
  it("empties a row whose every piece was replaced, but keeps the row", () => {
    const next = groups(true);
    next.groups[0].spans[0].replaces = ["0,0,0,0"];
    setIslandGroups(next);
    const [, b] = fillIslandGroups(
      markIslandGroups([row("A"), row("A")], 1818),
    );
    expect(b.geometry).toEqual({ type: "MultiPolygon", coordinates: [] });
  });
  it("hides drafts unless the preview asks for them", () => {
    setIslandGroups(groups(false));
    expect(islandGroupVersions(1818)).toEqual([]);
    setIslandGroups(groups(false), true);
    const [a] = markIslandGroups([row("A")], 1818);
    expect(groupNotes(a.properties).map((g) => g.id)).toEqual(["test"]);
    expect(islandGroupVersions(1818)).toEqual(["islands:test:1800"]);
  });
  it("leaves the island blank when its owner is absent", () => {
    setIslandGroups(groups(true));
    const rows = [row("C")];
    expect(fillIslandGroups(markIslandGroups(rows, 1818))).toEqual(rows);
  });
});

it("keeps the built groups in step with their sources", () => {
  expect(built.groups.map((g) => ({ ...g, spans: undefined }))).toEqual(
    source.groups.map(({ id, name_ko, sources, confidence, reviewed }) => ({
      id,
      name_ko,
      sources,
      confidence,
      reviewed,
      spans: undefined,
    })),
  );
  for (const g of source.groups) {
    expect(g.sources.length, g.id).toBeGreaterThan(0);
    for (const url of g.sources) expect(url, g.id).toMatch(/^https:\/\//);
    expect(g.confidence, g.id).toBeLessThanOrEqual(2);
    const { spans } = built.groups.find((b) => b.id === g.id)!;
    for (const s of spans) {
      expect(s.from, g.id).toBeGreaterThanOrEqual(g.start);
      expect(s.to, g.id).toBeLessThanOrEqual(Math.min(g.end, 1913));
      for (const id of s.islands) {
        expect(built.rings).toHaveProperty(id);
        expect(g.members, id).toContain(parseInt(id));
      }
    }
  }
});

it.skipIf(!existsSync("public/data/base/epochs.json"))(
  "gives Ulleungdo and Dokdo to Korea and nobody else",
  () => {
    setIslandGroups(built as IslandGroups, true);
    for (const e of epochs().filter((e) => e.end >= 1800 && e.start <= 1910)) {
      const year = Math.max(e.start, 1800);
      const rows = fillIslandGroups(
        markIslandGroups(
          mergeDisplayYear(
            toPolities(
              JSON.parse(readFileSync("public/data/base/" + e.file, "utf8")),
            ),
            [],
            year,
            new Set(),
          ),
          year,
        ),
      );
      for (const point of [
        [130.86, 37.5],
        [131.8614, 37.2428],
      ])
        expect(
          rows
            .filter((f) =>
              (f.geometry.type === "Polygon"
                ? [f.geometry.coordinates]
                : f.geometry.coordinates
              ).some(([shell]) => inRing(point, shell)),
            )
            .map((f) => f.properties.id),
          `${year} ${point}`,
        ).toEqual([year < 1898 ? "Q28179" : "Q28233"]);
    }
  },
);
