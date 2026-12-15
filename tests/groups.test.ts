import { expect, it } from "vitest";
import { geoContains, geoArea } from "d3-geo";
import { prepareGroups } from "../scripts/groups";
import type { PolityFeature } from "../src/data/loader";
import { mergeYear, type OverlayFeature } from "../src/data/merge";
import { createPolityReuse, materialKey } from "../src/globe/reuse";
import { selectionInEpoch, membershipText } from "../src/panel/selection";
import fixture from "./fixtures/overlay.json";

function box(a: number, b: number) {
  return {
    type: "Polygon" as const,
    coordinates: [
      [
        [a, 0],
        [a, 4],
        [b, 4],
        [b, 0],
        [a, 0],
      ],
    ],
  };
}
function row(i: number, name: string, a = 0, b = 4, id = "q"): PolityFeature {
  return {
    type: "Feature",
    geometry: box(a, b),
    properties: {
      row: i,
      id,
      name,
      wikidata: id,
      wikipedia: "",
      from: -4,
      to: 2,
      polityFrom: -4,
      polityTo: 2,
    },
  };
}
function build(
  rows: PolityFeature[],
  links: { Components?: string; MemberOf?: string }[],
) {
  const warnings: string[] = [];
  prepareGroups(rows, links, (m) => warnings.push(m));
  return warnings.join(" ");
}
const hits = (rows: PolityFeature[], x: number) =>
  rows
    .filter((f) => geoContains(f.geometry, [x, 2]))
    .map((f) => f.properties.name);
it("keeps hidden ancestors, cuts original child footprints and separates same-ID picks", () => {
  const a = row(0, "(A)"),
    b = row(1, "(B)"),
    c = row(2, "B", 0, 2);
  build(
    [a, b, c],
    [
      { Components: "(B)" },
      { Components: "B", MemberOf: "(A)" },
      { MemberOf: "(B)" },
    ],
  );
  const visible = mergeYear([a, b, c], [], -1, null);
  expect(hits(visible, 1)).toEqual(["B"]);
  expect(hits(visible, 3)).toEqual(["(B)"]);
  expect(visible[1].properties.parents?.map((f) => f.properties.name)).toEqual([
    "(B)",
    "(A)",
  ]);
  expect(materialKey(visible[1].properties)).toBe("q");
  expect(materialKey(visible[0].properties)).not.toBe("q");
  expect(
    selectionInEpoch(visible[1].properties, [visible[0].properties])?.present,
  ).toBe(false);
  expect(membershipText("오대 십국 시대")).toBe("오대 십국 시대에 속해요.");
  expect(membershipText("신성 로마 제국")).toBe(
    "기본 지도에서는 ‘신성 로마 제국’으로 함께 묶여 있어요.",
  );
  expect(membershipText("칼마르 동맹")).not.toContain("속해요");
});
it("keeps holes and islands, ignores boundary contacts, invalidates a stable parent across BCE steps", () => {
  const reuse = createPolityReuse();
  function step(i: number) {
    const g = row(0, "(G)"),
      m = row(i, "M", 0, i),
      edge = row(3, "E", 4, 5);
    if (m.geometry.type === "Polygon")
      m.geometry.coordinates.push([
        [0.2, 1],
        [0.8, 1],
        [0.8, 3],
        [0.2, 3],
        [0.2, 1],
      ]);
    g.geometry = {
      type: "MultiPolygon",
      coordinates: [box(0, 4).coordinates, box(6, 7).coordinates],
    };
    build(
      [g, m, edge],
      [
        { Components: "M;E" },
        { MemberOf: "(G)" },
        { MemberOf: "(G)" },
        { MemberOf: "(G)" },
      ],
    );
    return reuse(mergeYear([g, m, edge], [], i - 3, null));
  }
  const first = step(1),
    second = step(2);
  expect(first[0]).not.toBe(second[0]);
  expect(geoArea(second[0].geometry)).toBeLessThan(1);
  for (const x of [0.5, 3, 6.5]) expect(hits(second, x)).toEqual(["(G)"]);
  expect(hits(second, 1.5)).toEqual(["M"]);
});
it("diagnoses missing, asymmetric, multiple and cyclic links without losing land", () => {
  const rows = [row(0, "(A)"), row(1, "(B)"), row(2, "M")];
  const log = build(rows, [
    { Components: "(B);M;Missing" },
    { Components: "(A)" },
    { MemberOf: "(B)" },
  ]);
  for (const word of ["missing", "mismatch", "multiple", "cycle"])
    expect(log).toContain(word);
  expect(mergeYear(rows, [], 1, null)).toHaveLength(3);
  const g = row(0, "(G)");
  expect(build([g], [{ Components: "missing" }])).toContain("missing");
  expect(mergeYear([g], [], 1, null)[0].geometry).toEqual(g.geometry);
});
it("retains the group when a member is invalid", () => {
  const g = row(0, "(G)"),
    m = row(1, "M");
  m.geometry.coordinates = [];
  expect(build([g, m], [{ Components: "M" }, { MemberOf: "(G)" }])).toContain(
    "failed",
  );
  expect(mergeYear([g, m], [], 1, null)[0].geometry).toEqual(g.geometry);
});
it("tracks both relabel fragments, clip, removal and one-to-many replacement", () => {
  const rows = [row(0, "(G)"), row(1, "M", 0, 4, "m")];
  build(rows, [{ Components: "M" }, { MemberOf: "(G)" }]);
  function recipe(id: string, a: number, b: number): OverlayFeature {
    return {
      type: "Feature",
      geometry: box(a, b),
      properties: {
        ...fixture.properties,
        id,
        replaces: ["m"],
        confidence: 2,
        unsupportedSegments: [],
        unsupportedShare: 0,
        segments: [],
      },
    };
  }
  const r = recipe("r", 0, 1),
    s = recipe("s", 2, 3);
  const run = (...o: OverlayFeature[]) => mergeYear(rows, o, 1, null);
  expect(hits(run(r, s), 1.5)).toEqual(["(G)"]);
  expect(hits(run(r, s), 2.5)).toEqual(["가상국"]);
  expect(hits(run({ ...r, geometry: null }), 1)).toEqual(["(G)"]);
  expect(
    hits(run({ ...r, properties: { ...r.properties, clipOnly: true } }), 0.5),
  ).toEqual(["(G)"]);
  const split = run({ ...r, properties: { ...r.properties, relabel: true } });
  expect(split).toHaveLength(2);
  expect(split.every((f) => f.properties.parents?.length === 1)).toBe(true);
});

it("resolves MemberOf alone and updates context without changing the member colour", () => {
  const m = row(0, "M"),
    a = row(1, "A"),
    b = row(2, "B");
  const reuse = createPolityReuse();
  function step(g: PolityFeature) {
    build([m, g], [{ MemberOf: g.properties.name }, {}, {}]);
    return reuse(mergeYear([m, g], [], 1, null));
  }
  const first = step(a),
    second = step(b);
  expect(first).toHaveLength(1);
  expect(second[0]).not.toBe(first[0]);
  expect(
    selectionInEpoch(
      first[0].properties,
      second.map((f) => f.properties),
    )?.row.parents,
  ).toEqual([expect.objectContaining({ geometry: b.geometry })]);
  expect(materialKey(first[0].properties)).toBe(
    materialKey(second[0].properties),
  );
});

it("drops the nearly collinear 1431 sliver that D3 fills outside the ring", () => {
  const g = row(0, "(G)");
  const a = [10.859569762537205, 44.2548557756772];
  g.geometry = {
    type: "Polygon",
    coordinates: [
      [
        a,
        [11.181882146427654, 44.32032940225338],
        [11.504194530318102, 44.38580302882954],
        a,
      ],
    ],
  };
  build([g, row(1, "M")], [{ Components: "M" }, { MemberOf: "(G)" }]);
  expect(g.properties.group?.residual).toEqual([]);
});

it("clips unrelated members and residuals, dropping fully covered rows in dev", () => {
  const rows = [
    row(0, "(G)", 0, 6),
    row(1, "M", 0, 3),
    row(2, "covered", 2, 3),
  ];
  build(rows, [{ Components: "M" }, { MemberOf: "(G)" }, {}]);
  const overlay: OverlayFeature = {
    type: "Feature",
    geometry: box(2, 5),
    properties: {
      ...fixture.properties,
      unsupportedSegments: [],
      unsupportedShare: 0,
      segments: [],
    },
  };
  const visible = mergeYear(rows, [overlay], 1, null);
  expect(hits(visible, 1)).toEqual(["M"]);
  expect(hits(visible, 2.5)).toEqual(["가상국"]);
  expect(hits(visible, 4)).toEqual(["가상국"]);
  expect(hits(visible, 5.5)).toEqual(["(G)"]);
  expect(visible).toHaveLength(3);
});
