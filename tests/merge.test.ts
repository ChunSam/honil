import { borderPaths, dashCount } from "../src/globe/borders";
import { expect, it } from "vitest";
import fixture from "./fixtures/overlay.json";
import type { PolityFeature } from "../src/data/loader";
import {
  mergeYear,
  runtimeOverlays,
  type OverlayFeature,
} from "../src/data/merge";
import { selectionInEpoch } from "../src/panel/selection";
import { displayName } from "../src/data/names";
import { createPolityReuse } from "../src/globe/reuse";

const ring: [number, number][] = [
  [0, 0],
  [2, 0],
  [2, 2],
  [0, 0],
];
const geometry = { type: "Polygon" as const, coordinates: [ring] };
const evidence = {
  note_ko: fixture.properties.note_ko,
  confidence: 1,
  sources: fixture.properties.sources,
  unsupportedShare: 0.414,
  unsupportedSegments: [ring.slice(2)],
};
const overlay: OverlayFeature = {
  type: "Feature",
  geometry,
  properties: {
    ...fixture.properties,
    ...evidence,
    segments: [
      { anchor: 1, start: 0, end: 2, unsupported: false },
      { anchor: 3, start: 2, end: 3, unsupported: true },
    ],
  },
};
const q = fixture.properties.wikidata;
function row(id: string, wikidata = id): PolityFeature {
  return {
    type: "Feature",
    geometry:
      id === q
        ? geometry
        : { ...geometry, coordinates: [ring.map(([x, y]) => [x + 10, y])] },
    properties: {
      id,
      wikidata,
      name: "Base",
      from: -2,
      to: 4,
      polityFrom: -6,
      polityTo: 10,
      wikipedia: "",
    },
  };
}
it.each([-1, 1, 2, 3])(
  "replaces by either field only during inclusive years (%i)",
  (year) => {
    const result = mergeYear(
      [row("slug", q), row(q, "")],
      [overlay],
      year,
      null,
    );
    expect(result.map((f) => f.properties.source)).toEqual(
      year === 1 || year === 2 ? ["overlay"] : ["cliopatria", "cliopatria"],
    );
  },
);
it("keeps input order and distinct meshes when two overlays replace one polity", () => {
  const other = {
    ...overlay,
    properties: { ...overlay.properties, id: "another" },
  };
  const result = mergeYear(
    [row("z"), row(q), row("a")],
    [overlay, other],
    1,
    null,
  );
  expect(result.map(({ properties: p }) => p.overlayId ?? p.id)).toEqual([
    "z",
    "a",
    "fictional",
    "another",
  ]);
  expect(result[0].properties.reviewed).toBe(true);
  const reuse = createPolityReuse();
  reuse([result[2]]);
  expect(reuse([result[3]])[0]).toBe(result[3]);
});
it("shares identity, Korean lookup and lifespan with a replaced row", () => {
  const base = row(q);
  const [merged] = mergeYear([base], [overlay], 1, null);
  const p = merged.properties;
  expect(p).toMatchObject({
    id: q,
    wikidata: q,
    from: 1,
    to: 2,
    polityFrom: -6,
    polityTo: 10,
    reviewed: false,
  });
  expect(displayName(p.id, p.name, { [q]: "가" })).toBe("가");
  expect(selectionInEpoch(base.properties, [p])?.row).toBe(p);
  expect(selectionInEpoch(p, [base.properties])?.row).toBe(base.properties);
});
it("uses the built span across base gaps, otherwise the recipe range", () => {
  const properties = { ...overlay.properties, polityFrom: -8, polityTo: 9 };
  expect(
    mergeYear([], [{ ...overlay, properties }], 1, null)[0].properties,
  ).toMatchObject({ polityFrom: -8, polityTo: 9 });
  expect(mergeYear([], [overlay], 1, null)[0].properties).toMatchObject({
    polityFrom: 1,
    polityTo: 2,
  });
});
it("keeps neutral overlays, filters theories before hiding and falls back to recipe identity", () => {
  const alt = {
    ...overlay,
    properties: { ...overlay.properties, theory: "alt" },
  };
  const neutral = {
    ...overlay,
    properties: {
      ...overlay.properties,
      id: "local",
      wikidata: undefined,
      replaces: [],
    },
  };
  const merge = (theory: string | null) =>
    mergeYear([row("distant", q)], [alt, neutral], 1, theory).map(
      (f) => f.properties,
    );
  expect(merge(null)[0].source).toBe("cliopatria");
  expect(merge("other")).toEqual(merge(null));
  expect(merge("alt")[0].source).toBe("overlay");
  expect(merge(null)[1]).toMatchObject({
    id: "local",
    name: "가상국",
    wikidata: "",
    polityFrom: 1,
    polityTo: 2,
  });
});
it("excludes unreviewed features before production replacement", () => {
  expect(runtimeOverlays([overlay], false)).toEqual([]);
  expect(runtimeOverlays([overlay], true)).toEqual([overlay]);
});

it("winds the globe cap around the small area without changing the recipe ring", () => {
  const ring = [
    [0, 0],
    [2, 0],
    [2, 2],
    [0, 0],
  ];
  const shape = { ...overlay, geometry: { ...geometry, coordinates: [ring] } };
  const [feature] = mergeYear([], [shape], 1, null);
  expect(feature.geometry.coordinates[0]).toEqual([
    [0, 0],
    [2, 2],
    [2, 0],
    [0, 0],
  ]);
  expect(ring[1]).toEqual([2, 0]);
});
it("keeps cached base objects on the empty overlay path", () => {
  const cached = mergeYear([row(q)], [], 1, null);
  expect(mergeYear(cached, [], 2, null)).toBe(cached);
});

it("keeps overlay evidence separate from base rows", () => {
  const [base, feature] = mergeYear([row("other")], [overlay], 1, null);
  expect(feature.properties).toMatchObject(evidence);
  for (const key of Object.keys(evidence) as (keyof typeof evidence)[])
    expect(base.properties[key]).toBeUndefined();
});

it("dashes the whole conjectural outline once, or just unsupported joins", () => {
  const [base, feature] = mergeYear([row("other")], [overlay], 1, null);
  expect(borderPaths(base)).toEqual([]);
  expect(borderPaths(feature)).toEqual([
    { points: feature.geometry.coordinates[0], dashed: true },
  ]);
  const [moderate] = mergeYear(
    [],
    [{ ...overlay, properties: { ...overlay.properties, confidence: 2 } }],
    1,
    null,
  );
  expect(borderPaths(moderate)).toEqual([
    { points: ring.slice(0, 3), dashed: false },
    { points: ring.slice(2), dashed: true },
  ]);
});

it("leaves supported moderate borders on the regular stroke", () => {
  const [feature] = mergeYear(
    [],
    [
      {
        ...overlay,
        properties: {
          ...overlay.properties,
          confidence: 2,
          unsupportedShare: 0,
          unsupportedSegments: [],
        },
      },
    ],
    1,
    null,
  );
  expect(borderPaths(feature)).toEqual([]);
});

it("keeps short joins legible and spaces longer dashes consistently", () => {
  expect(
    dashCount([
      [0, 0],
      [0.1, 0],
    ]),
  ).toBe(3);
  expect(
    dashCount([
      [0, 0],
      [12, 0],
    ]),
  ).toBe(
    2 *
      dashCount([
        [0, 0],
        [6, 0],
      ]),
  );
});

it("partitions only the matched row, preserving split base edges and mesh identity", () => {
  const target = row(q);
  target.geometry = {
    type: "Polygon",
    coordinates: [
      [
        [0, 0],
        [0, 1],
        [3, 1],
        [3, 0],
        [0, 0],
      ],
    ],
  };
  const base = mergeYear([target], [], 0, null);
  const mask = {
    ...overlay,
    properties: {
      ...overlay.properties,
      relabel: true as const,
      wikidata: undefined,
      confidence: 2,
    },
  };
  const [rest, inside] = mergeYear(base, [mask], 1, null);
  expect(rest.properties).toEqual(base[0].properties);
  expect(inside.properties).toMatchObject({
    name: "가상국",
    source: "overlay",
    originalName: "Fiction",
    sources: evidence.sources,
  });
  const paths = borderPaths(inside);
  expect(paths.filter((p) => p.dashed).map((p) => p.points)).toEqual([
    [
      [0, 0],
      [1, 1],
    ],
  ]);
  expect(
    paths.filter((p) => !p.dashed).flatMap((p) => p.points),
  ).toContainEqual([2, 1]);
  expect(inside.properties.unsupportedShare).toBeCloseTo(
    Math.SQRT2 / (4 + Math.SQRT2),
  );
  const reuse = createPolityReuse();
  reuse(base);
  expect(reuse([rest, inside])[0]).toBe(rest);
  expect(mergeYear([], [mask], 1, null)).toEqual([]);
});

it("retains provenance changes on a straight mask cut across a base polygon", () => {
  const target = row(q);
  target.geometry = {
    type: "Polygon",
    coordinates: [
      [
        [-1, -1],
        [-1, 3],
        [3, 3],
        [3, -1],
        [-1, -1],
      ],
    ],
  };
  const points: [number, number][] = [
    [0, 0],
    [1, 0],
    [2, 0],
    [2, 2],
    [0, 0],
  ];
  const mask = {
    ...overlay,
    geometry: { ...geometry, coordinates: [points] },
    properties: {
      ...overlay.properties,
      relabel: true as const,
      unsupportedSegments: [points.slice(0, 2)],
      segments: [
        { anchor: 0, start: 0, end: 1, unsupported: true },
        { anchor: 1, start: 1, end: 4, unsupported: false },
      ],
    },
  };
  const [rest, inside] = mergeYear([target], [mask], 1, null);
  expect(rest.geometry.coordinates).toHaveLength(2);
  expect(borderPaths(inside).filter((path) => path.dashed)).toEqual([
    {
      points: [
        [1, 0],
        [0, 0],
      ],
      dashed: true,
    },
  ]);
});

it("leaves small cuts silent and lets the overlay alone draw the seam", () => {
  const other = row("other");
  other.geometry = {
    type: "Polygon",
    coordinates: [
      [
        [1.99, 0.5],
        [1.99, 1],
        [3, 1],
        [3, 0.5],
        [1.99, 0.5],
      ],
    ],
  };
  const [rest, fill] = mergeYear([other], [overlay], 1, null);
  expect(rest.properties.source).toBe("cliopatria");
  expect(rest.properties.overlaps).toBeUndefined();
  expect(fill.properties.overlaps).toBeUndefined();
  expect(borderPaths(rest)).toEqual([
    {
      dashed: false,
      points: [
        [2, 1],
        [3, 1],
        [3, 0.5],
        [2, 0.5],
      ],
    },
  ]);
  expect(borderPaths(fill)[0].dashed).toBe(true);
});
