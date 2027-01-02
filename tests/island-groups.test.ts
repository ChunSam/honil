import { existsSync, readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { joinGroupParts, type Group } from "../scripts/island-groups";
import source from "../data-src/island-groups.json";
import built from "../src/data/island-groups.json";
import places from "../data-src/places-ko.json";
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

describe("joining parts of a group build", () => {
  const span = (from: number, to: number, islands: string[]) => ({
    from,
    to,
    owner: "A",
    islands,
    replaces: [],
  });
  const other = ring.map(([x, y]) => [x + 9, y]);
  const list = [
    { id: "old", start: 1800, end: 1913 },
    { id: "new", start: 1914, end: 2024 },
  ];
  const stored = {
    groups: [{ id: "old", spans: [span(1800, 1913, ["1", "2-5"])] }],
    rings: { "1": ring, "2-5": ring },
  };
  const part = (
    from: number,
    to: number,
    islands: string[],
    rings: Record<string, number[][]>,
  ) => ({ from, to, spans: { new: [span(from, to, islands)] }, rings });
  it("keeps groups outside the parts and joins equal spans", () => {
    const { spans, rings } = joinGroupParts(list, stored, [
      part(1951, 2024, ["1", "2-0"], { "1": ring, "2-0": other }),
      part(1914, 1950, ["1", "2-7"], { "1": ring, "2-7": other }),
    ]);
    expect(spans.new).toHaveLength(1);
    expect([spans.new[0].from, spans.new[0].to]).toEqual([1914, 2024]);
    expect(spans.old[0].islands.map((id) => rings[id])).toEqual([ring, ring]);
    expect(spans.new[0].islands.map((id) => rings[id])).toEqual([ring, other]);
    expect(Object.keys(rings)).toHaveLength(3);
  });
  it("keeps a change of outline apart", () => {
    const { spans, rings } = joinGroupParts(list, stored, [
      part(1914, 1950, ["2-0"], { "2-0": ring }),
      part(1951, 2024, ["2-0"], { "2-0": other }),
    ]);
    expect(spans.new.map((s) => rings[s.islands[0]])).toEqual([ring, other]);
  });
  it("keeps a stored group that the parts reach only in part", () => {
    const { spans } = joinGroupParts(list, stored, [
      part(1911, 2024, ["1"], { "1": ring }),
    ]);
    expect(spans.old).toMatchObject([{ from: 1800, to: 1913 }]);
  });
  it("refuses years that no part built", () => {
    const some = part(1914, 1950, ["1"], { "1": ring });
    const late = part(1952, 2024, ["1"], { "1": ring });
    expect(() => joinGroupParts(list, stored, [some])).toThrow("cover new");
    expect(() => joinGroupParts(list, stored, [some, late])).toThrow("cover");
    expect(() => joinGroupParts(list, stored, [some, some])).toThrow("overlap");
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

// Islands whose owner differs from the nearest coast, or is left open.
const ownersOf = (island: number, year: number) =>
  built.groups
    .flatMap((g) => g.spans)
    .filter((s) => s.from <= year && year <= s.to)
    .filter((s) => s.islands.some((id) => parseInt(id) === island))
    .map((s) => s.owner);
it.each([
  ["Changnindo", 2648, { 1946: "Q484104", 1952: "Q884", 1953: "Q423" }],
  ["Baengnyeongdo", 3388, { 1945: "Q503585", 1947: "Q484104", 2024: "Q884" }],
  ["Tokunoshima", 1049, { 1945: "Q188712", 1952: "Q30", 1953: "Q17" }],
  ["Shikotan", 350, { 1945: "Q188712", 1946: "Q15180", 1992: "Q159" }],
  ["Daishan", 154, { 1938: "Q13426199", 1939: "Q188712", 1950: "Q148" }],
  ["Shengsi", 2946, { 1937: "Q13426199", 1938: null, 1946: "Q13426199" }],
  ["Milos", 883, { 1940: "Q1358836", 1941: "Q7318", 1945: "Q209065" }],
  ["Ios", 1797, { 1941: "Q172579", 1944: "Q7318", 1945: "Q209065" }],
  ["Antikythera", 1789, { 1940: "Q1358836", 1941: null, 1945: "Q209065" }],
  ["Karpathos", 879, { 1943: "Q172579", 1945: "Q8680", 1947: "Q209065" }],
  ["Vis", 278, { 1919: null, 1921: "Q191077", 1941: "Q172579", 1944: null }],
  ["Lastovo", 1818, { 1918: "Q28513", 1921: "Q172579", 1946: "Q83286" }],
  ["Brač", 913, { 1919: "Q191077", 1941: null, 1945: "Q191077" }],
  ["Suðuroy", 962, { 1939: "Q35", 1942: "Q8680", 1945: "Q35" }],
  ["Grand Turk", 1633, { 1972: "Q8680", 1973: "Q145", 2024: "Q145" }],
  ["Mayaguana", 779, { 1972: "Q8680", 1973: "Q778" }],
])("dates the owners of %s", (_, island, owners) => {
  for (const [year, owner] of Object.entries(owners))
    expect(ownersOf(island, +year), year).toEqual(owner ? [owner] : []);
});
it("paints no island from two groups in one year", () => {
  for (let year = 1800; year <= 2024; year++) {
    const ids = built.groups
      .flatMap((g) => g.spans)
      .filter((s) => s.from <= year && year <= s.to)
      .flatMap((s) => [...new Set(s.islands.map((id) => parseInt(id)))]);
    expect(new Set(ids).size, String(year)).toBe(ids.length);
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
