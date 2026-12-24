import { expect, it, vi } from "vitest";
import {
  mkdtemp,
  mkdir,
  readFile,
  copyFile,
  writeFile,
  rm,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  assemble,
  sliceLine,
  type Anchor,
  type Point,
} from "../scripts/overlay/assemble.ts";
import { placePoint, physicalLayers } from "../scripts/overlay/sources.ts";
import { buildOverlay } from "../scripts/build-overlay.ts";

const fixture = "tests/fixtures/overlay.json";
const anchors: Anchor[] = JSON.parse(await readFile(fixture, "utf8")).properties
  .anchors;
const line: Point[] = [
  [3, 0],
  [2, 0],
  [0, 0],
];
const layers = {
  rivers: [{ name_en: "Test", ne_id: 7, lines: [line] }],
  coasts: [
    [
      [2, 0],
      [2, 2],
    ],
  ] as Point[][],
};
const places: Record<string, Point> = {
  Q999999991: [0, 0],
  Q999999992: [2, 0],
  Q999999993: [2, 2],
};

it("projects inside edges and slices in travel order", () => {
  const path: Point[] = [
    [0, 0],
    [1, 0],
    [1, 3],
  ];
  const expected = [
    [0.5, 0],
    [1, 0],
    [1, 2],
  ];
  expect(sliceLine([0.5, 1 / 4], [2, 2], [path])).toEqual(expected);
  expect(sliceLine([2, 2], [0.5, 1 / 4], [path])).toEqual(expected.reverse());
});
it("keeps the direct interval on one edge and rejects disconnected river parts", () => {
  expect(sliceLine([1, 0], [1.5, 0], [line])).toEqual([
    [1, 0],
    [1.5, 0],
  ]);
  expect(() =>
    sliceLine(
      [0, 0],
      [4, 0],
      [
        line,
        [
          [4, 0],
          [5, 0],
        ],
      ],
    ),
  ).toThrow(/different river/);
});
it("takes the shorter closed coast across its seam in either direction", () => {
  const loop: Point[] = [
    [0, 0],
    [4, 0],
    [4, 4],
    [0, 4],
    [0, 0],
  ];
  expect(sliceLine([0, 1], [1, 0], [loop], true)).toEqual([
    [0, 1],
    [0, 0],
    [1, 0],
  ]);
  expect(sliceLine([1, 0], [0, 1], [loop], true)).toEqual([
    [1, 0],
    [0, 0],
    [0, 1],
  ]);
  expect(() =>
    sliceLine(
      [0, 0],
      [2, 2],
      [
        line,
        [
          [2, 1],
          [2, 2],
        ],
      ],
      true,
    ),
  ).toThrow(/different/);
});
it("reverses the river, closes with a densified great circle and measures length", () => {
  const { ring, segments, unsupportedShare } = assemble(
    anchors,
    places,
    layers,
  );
  expect(ring.slice(0, 3)).toEqual([
    [0, 0],
    [2, 0],
    [2, 2],
  ]);
  expect(ring.at(-1)).toEqual(ring[0]);
  expect(ring.length).toBeGreaterThan(4);
  expect(ring[3][1]).toBeGreaterThan(ring[3][0]);
  expect(segments.map((s) => [s.anchor, s.unsupported])).toEqual([
    [1, false],
    [3, false],
    [5, true],
  ]);
  expect(unsupportedShare).toBeCloseTo(Math.SQRT2 / (2 + Math.SQRT2), 4);
});
it("counts implicit joins and off-line connectors as unsupported", () => {
  expect(
    assemble([anchors[0], anchors[2], anchors[4]], places, layers)
      .unsupportedShare,
  ).toBe(1);
  expect(
    assemble(anchors, { ...places, Q999999991: [0, 1] }, layers).segments[0]
      .unsupported,
  ).toBe(true);
});
it("requires a unique river pin including for NE rows without IDs", () => {
  const data = physicalLayers(
    [7, undefined].map((ne_id) => ({
      properties: { name_en: "Test", ne_id },
      geometry: { type: "MultiLineString", coordinates: [line] },
    })),
    [],
  );
  expect(() => assemble(anchors, places, data)).toThrow(/7.*row:1/);
  for (const ne_id of [7, "row:1"])
    expect(
      assemble(
        anchors.map((a) => (a.kind === "river" ? { ...a, ne_id } : a)),
        places,
        { ...data, coasts: layers.coasts },
      ).ring[1],
    ).toEqual([2, 0]);
});
it("rejects malformed cyclic recipes", () => {
  expect(() => assemble(anchors.slice(0, 2), places, layers)).toThrow(/three/);
  expect(() => assemble(anchors.slice(1), places, layers)).toThrow(/place/);
  expect(() =>
    assemble(
      [...anchors, { kind: "bad" } as unknown as Anchor],
      places,
      layers,
    ),
  ).toThrow(/unknown/i);
});
function claims(...points: Point[]) {
  return {
    claims: {
      P625: points.map(([longitude, latitude]) => ({
        mainsnak: { datavalue: { value: { longitude, latitude } } },
      })),
    },
  };
}
it("reports missing and conflicting coordinates but accepts repeats", () => {
  expect(() => placePoint("Q0", claims())).toThrow(/Q0.*P625/);
  expect(() => placePoint("Q0", claims([0, 1], [2, 3]))).toThrow(/0,1.*2,3/);
  expect(placePoint("Q0", claims([0, 1], [0, 1]))).toEqual([0, 1]);
});
it("builds a cached synthetic recipe, plots it and excludes it in production", async () => {
  const root = await mkdtemp(join(tmpdir(), "honil-"));
  const request = vi.fn(async () =>
    Response.json({
      entities: Object.fromEntries(
        Object.entries(places).map(([id, p]) => [id, claims(p)]),
      ),
    }),
  );
  vi.stubGlobal("fetch", request);
  try {
    const dir = join(root, "data-src/overlay");
    await mkdir(join(root, "data-src"), { recursive: true });
    await copyFile(
      "data-src/theories.json",
      join(root, "data-src/theories.json"),
    );
    const output = async () =>
      JSON.parse(
        await readFile(
          join(root, "public/data/overlay/east-asia.geojson"),
          "utf8",
        ),
      );
    await buildOverlay(root, false, layers);
    expect((await output()).features).toEqual([]);
    expect(
      JSON.parse(
        await readFile(join(root, "public/data/theories.json"), "utf8"),
      ),
    ).toEqual(JSON.parse(await readFile("data-src/theories.json", "utf8")));
    await mkdir(dir, { recursive: true });
    const raw = join(root, "data-raw/cliopatria");
    await mkdir(raw, { recursive: true });
    await writeFile(
      join(raw, "cliopatria.geojson"),
      JSON.stringify({
        features: [
          { properties: { Type: "POLITY", Wikidata: "Q999999990" } },
          { properties: { Type: "OTHER", Wikidata: "Q999999989" } },
        ],
      }),
    );
    await copyFile(fixture, join(dir, "example.json"));
    await buildOverlay(root, false, layers);
    const [feature] = (await output()).features;
    expect(feature.geometry.type).toEqual("Polygon");
    expect(feature.properties.unsupportedShare).toBeCloseTo(0.414, 3);
    const { note_ko, confidence, sources } = JSON.parse(
      await readFile(fixture, "utf8"),
    ).properties;
    expect(feature.properties).toMatchObject({
      note_ko,
      confidence,
      sources,
      unsupportedSegments: [feature.geometry.coordinates[0].slice(2)],
    });
    const base = join(root, "public/data/base");
    await mkdir(base, { recursive: true });
    await writeFile(
      join(base, "epochs.json"),
      JSON.stringify([{ start: 1, end: 2, file: "test.topojson" }]),
    );
    for (const key of ["land", "polities"]) {
      const topology = {
        type: "Topology",
        objects: {
          [key]: {
            type: "GeometryCollection",
            geometries: [
              {
                type: "Polygon",
                arcs: [[0]],
                properties: { wikidata: "Q999999990" },
              },
            ],
          },
        },
        arcs: feature.geometry.coordinates,
      };
      await writeFile(
        join(base, key === "land" ? "land.topojson" : "test.topojson"),
        JSON.stringify(topology),
      );
    }
    await buildOverlay(root, false, layers, true);
    const svg = await readFile(
      join(root, "docs/review/overlay/fictional.svg"),
      "utf8",
    );
    for (const text of [
      "<svg",
      "모형강",
      "가성",
      "stroke-dasharray",
      "Q999999990",
      "CC BY 4.0",
    ])
      expect(svg).toContain(text);
    await buildOverlay(root, false, layers);
    expect(request).toHaveBeenCalledTimes(1);
    expect(
      JSON.parse(
        await readFile(join(root, "data-raw/wikidata/places.json"), "utf8"),
      ).fetchedAt,
    ).toBeTruthy();
    await buildOverlay(root, true, layers);
    expect((await output()).features).toEqual([]);
    const other = JSON.parse(await readFile(fixture, "utf8"));
    other.properties.replaces = ["Q999999989"];
    await writeFile(join(dir, "other.json"), JSON.stringify(other));
    await writeFile(join(dir, "broken.json"), "{");
    await expect(buildOverlay(root, false, layers)).rejects.toThrow(
      /broken.json[\s\S]*other.json.*fictional.*Duplicate[\s\S]*Q999999989/,
    );
    expect((await output()).features).toEqual([]);
  } finally {
    vi.unstubAllGlobals();
    await rm(root, { recursive: true, force: true });
  }
});

it("preserves recipe diagnostics when source data is unavailable", async () => {
  const root = await mkdtemp(join(tmpdir(), "honil-"));
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
  try {
    const dir = join(root, "data-src/overlay");
    await mkdir(join(root, "data-src"), { recursive: true });
    await copyFile(
      "data-src/theories.json",
      join(root, "data-src/theories.json"),
    );
    await mkdir(dir, { recursive: true });
    await copyFile(fixture, join(dir, "example.json"));
    await writeFile(join(dir, "broken.json"), "{");
    await expect(buildOverlay(root, false, layers)).rejects.toThrow(
      /broken.json[\s\S]*example.json.*fictional.*cliopatria[\s\S]*offline/,
    );
  } finally {
    vi.unstubAllGlobals();
    await rm(root, { recursive: true, force: true });
  }
});

it("moves a crowded review label to the left without moving its marker", async () => {
  const { reviewSvg } = await import("../scripts/overlay/review.ts");
  const recipe = JSON.parse(await readFile(fixture, "utf8"));
  const { ring, segments } = assemble(anchors, places, layers);
  recipe.geometry = { type: "Polygon", coordinates: [ring] };
  recipe.properties.segments = segments;
  const svg = reviewSvg(
    recipe,
    layers,
    { ...places, Q999999992: [0.05, 0] },
    [],
    [],
  );
  expect(svg).toContain(
    'translate(233.00,600.00)"><circle r="4"/><text x="-7"',
  );
  expect(svg).toMatch(/text-anchor="end"[^>]*>나성</);
  const above = reviewSvg(
    recipe,
    layers,
    { ...places, Q999999992: [0.08, 0.05] },
    [],
    [],
  );
  expect(above).toMatch(/text-anchor="end"[^>]*>가성</);
  // A river midpoint can also cover a label.
  recipe.geometry.coordinates = [
    [
      [0, 0],
      [0.08, 0.05],
      [2, 0],
      [2, 2],
      [0, 0],
    ],
  ];
  recipe.properties.segments = [
    { anchor: 1, start: 0, end: 2, unsupported: false },
  ];
  expect(reviewSvg(recipe, layers, places, [], [])).toMatch(
    /text-anchor="end"[^>]*>가성</,
  );
});

it("verifies the exact named island contour and rejects shifted or missing inputs", () => {
  const ring: Point[] = [
    [1, 1],
    [1, 2],
    [2, 1],
    [1, 1],
  ];
  const anchors: Anchor[] = [
    {
      kind: "island",
      name_ko: "섬",
      source: "https://example.org",
      index: 0,
      sha256:
        "6637c69229534bc30d876540256c5f00b866bbc67c75f570a5240689ed989f2f",
    },
    { kind: "coast" },
  ];
  const get = (coasts: Point[][]) =>
    assemble(anchors, {}, { coasts, rivers: [] });
  expect(get([ring]).ring).toEqual(ring);
  expect(() => get([])).toThrow();
  expect(() => get([ring.slice().reverse()])).toThrow();
});
