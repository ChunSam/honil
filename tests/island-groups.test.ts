import { existsSync, readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import type { Group } from "../scripts/island-groups";
import source from "../data-src/island-groups.json";
import built from "../src/data/island-groups.json";
import early from "../src/data/early-island-groups.json";
import places from "../data-src/places-ko.json";
import { FIRST_FIT_YEAR } from "../src/data/fit-periods";
import { ownerAt } from "../src/globe/places";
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
import { mergeDisplayYear, runtimeOverlays } from "../src/data/merge";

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
    (source.groups as Group[]).map(
      ({ id, name_ko, sources, confidence, reviewed, note_ko }) => ({
        id,
        name_ko,
        sources,
        confidence,
        reviewed,
        note_ko,
        spans: undefined,
      }),
    ),
  );
  for (const g of source.groups) {
    expect(g.sources.length, g.id).toBeGreaterThan(0);
    for (const url of g.sources) expect(url, g.id).toMatch(/^https:\/\//);
    expect(g.confidence, g.id).toBeLessThanOrEqual(2);
    const { spans } = built.groups.find((b) => b.id === g.id)!;
    for (const s of spans) {
      expect(s.from, g.id).toBeGreaterThanOrEqual(g.start);
      expect(s.to, g.id).toBeLessThanOrEqual(g.end);
      for (const id of s.islands) {
        expect(built.rings).toHaveProperty(id);
        expect(g.members, id).toContain(parseInt(id));
      }
    }
  }
});

const KOREA: [number, number, string][] = [
  [512, 681, "Q28456"],
  [682, 891, "Q715257"],
  [930, 1259, "Q28208"],
  [1363, 1391, "Q28208"],
  [1392, 1897, "Q28179"],
  [1898, 1910, "Q28233"],
  [1911, 1945, "Q503585"],
  [1946, 1947, "Q484104"],
  [1948, 2024, "Q884"],
];
const EAST = built.groups.filter((g) => g.id.startsWith("ulleung-dokdo-"));
it("names a Korean owner of Ulleungdo and Dokdo in every dated year", () => {
  const spans = EAST.flatMap((g) => g.spans);
  for (let year = 500; year <= 2024; year++) {
    const owner = KOREA.find(([a, b]) => a <= year && year <= b)?.[2];
    const found = spans.filter((s) => s.from <= year && year <= s.to);
    expect(
      found.map((s) => s.owner),
      String(year),
    ).toEqual(owner ? [owner] : []);
    // The approved overlay of 1910-1945 draws Ulleungdo itself.
    if (owner)
      expect(found[0].islands, String(year)).toEqual(
        owner === "Q503585" ? ["6716"] : ["3387", "6716"],
      );
  }
});
it("explains Ulleungdo and Dokdo in words of their own period", () => {
  expect(EAST).toHaveLength(6);
  for (const g of EAST) expect(g.note_ko, g.id).toMatch(/요\.$/);
});
it("keeps a small copy of the groups before the fitted periods", () => {
  const groups = built.groups.filter((g) =>
    g.spans.some((s) => s.from < FIRST_FIT_YEAR),
  );
  expect(early.groups).toEqual(groups);
  for (const g of groups)
    for (const s of g.spans)
      for (const id of s.islands)
        expect(early.rings[id as keyof typeof early.rings]).toEqual(
          built.rings[id as keyof typeof built.rings],
        );
});

it.skipIf(!existsSync("public/data/base/epochs.json"))(
  "gives Ulleungdo and Dokdo to Korea and nobody else",
  () => {
    setIslandGroups(built as IslandGroups, true);
    const overlays = runtimeOverlays(
      JSON.parse(readFileSync("public/data/overlay/east-asia.geojson", "utf8"))
        .features,
      false,
    );
    const years = new Set(
      [...epochs().map((e) => e.start), ...KOREA.flatMap(([a, b]) => [a, b])]
        .flatMap((y) => [y - 1, y, y + 1])
        .filter((y) => y >= 490 && y <= 2024),
    );
    for (const year of years) {
      const { file } = epochs().find((e) => e.start <= year && year <= e.end)!;
      const rows = fillIslandGroups(
        markIslandGroups(
          mergeDisplayYear(
            toPolities(
              JSON.parse(readFileSync("public/data/base/" + file, "utf8")),
            ),
            overlays,
            year,
            new Set(),
          ),
          year,
        ),
      );
      const owner = KOREA.find(([a, b]) => a <= year && year <= b)?.[2];
      for (const point of [[130.86, 37.5], places[0].inside])
        expect(ownerAt(rows, point)?.properties.id, `${year} ${point}`).toBe(
          owner,
        );
    }
  },
  120_000,
);
