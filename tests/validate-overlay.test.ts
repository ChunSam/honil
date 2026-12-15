import { readFile } from "node:fs/promises";
import { expect, it } from "vitest";
import { parseRecipes, validate } from "../scripts/overlay/validate.ts";
import { ringError, overlaps } from "../scripts/overlay/geometry.ts";
import type { Layers, Point } from "../scripts/overlay/assemble.ts";

const fixture = JSON.parse(
  await readFile("tests/fixtures/overlay.json", "utf8"),
);
const { anchors, sources } = fixture.properties;
const places: Record<string, Point> = {
  Q999999991: [0, 0],
  Q999999992: [2, 0],
  Q999999993: [2, 2],
  Q999999994: [0, 2],
};
const layers: Layers = {
  rivers: [
    {
      name_en: "Test",
      ne_id: 7,
      lines: [
        [
          [0, 0],
          [2, 0],
        ],
      ],
    },
  ],
  coasts: [
    [
      [2, 0],
      [2, 2],
    ],
  ],
};
const polities = new Map([["Q999999990", { polityFrom: -6, polityTo: 10 }]]);
function recipe(changes: object = {}) {
  return { ...fixture, properties: { ...fixture.properties, ...changes } };
}
function check(...rows: unknown[]) {
  const input = parseRecipes(
    rows.map((row, i) => ({ file: i + ".json", text: JSON.stringify(row) })),
  );
  return validate(
    input,
    places,
    layers,
    polities,
    undefined,
    ["example", "other", "x"].map((id) => ({ id, from: 1, to: 4 })),
  ).issues;
}
it("accepts the full fixture, slider endpoints, inclusive single years and confidence 2", () => {
  expect(check(recipe({ from: -3000, to: 2024, confidence: 2 }))).toEqual([]);
  expect(check(recipe({ from: 2, theory: "example", replaces: [] }))).toEqual(
    [],
  );
});
it("accepts optional inclusive lifespan bounds", () => {
  expect(check(recipe({ polityFrom: 1 }))).toEqual([]);
  expect(check(recipe({ polityTo: 2 }))).toEqual([]);
});
it.each([
  { polityFrom: 2 },
  { polityTo: 1 },
  { polityFrom: 0.5 },
  { polityTo: 2.5 },
])("rejects invalid lifespan bounds %o", (bounds) => {
  expect(check(recipe(bounds))).toContainEqual(
    expect.objectContaining({
      level: "error",
      message: expect.stringContaining(Object.keys(bounds)[0]),
    }),
  );
});
it("preserves the optional polity Wikidata ID", () => {
  expect(check(recipe({ wikidata: undefined }))).toEqual([]);
  const input = parseRecipes([
    { file: "fixture.json", text: JSON.stringify(fixture) },
  ]);
  expect(
    validate(input, places, layers, polities).features[0].properties.wikidata,
  ).toBe("Q999999990");
});
it.each(Object.keys(fixture.properties).filter((key) => key !== "wikidata"))(
  "requires %s",
  (key) => {
    expect(
      check(recipe({ [key]: undefined })).some((i) => i.message.includes(key)),
    ).toBe(true);
  },
);
it.each([
  ["id", "../unsafe"],
  ["id", 1],
  ["wikidata", "Q1x"],
  ["wikidata", 123],
  ["name_ko", 3],
  ["name_en", " "],
  ["note_ko", false],
  ["from", -3001],
  ["to", 2025],
  ["from", 1.1],
  ["to", "2"],
  ["theory", {}],
  ["reviewed", 1],
  ["confidence", 0],
  ["confidence", 4],
  ["confidence", 1.5],
  ["confidence", 3],
  ["replaces", ["Q123"]],
  ["replaces", [1]],
  ["sources", []],
  ["sources", [...sources, null]],
  ...[
    { title: " " },
    { url: "ftp://example.org" },
    { url: "https://" },
    { license: 2 },
  ].map((p) => ["sources", [...sources, { ...sources[0], ...p }]]),
  ["anchors", anchors.slice(0, 2)],
  ["anchors", [null, ...anchors]],
  ...[
    { source: undefined },
    { source: "url" },
    { wikidata: "abc" },
    { kind: "other" },
  ].map((p) => ["anchors", [{ ...anchors[0], ...p }, ...anchors.slice(1)]]),
  ...[
    { source: undefined },
    { source: "file:///a" },
    { name_en: 1 },
    { ne_id: false },
  ].map((p) => [
    "anchors",
    [anchors[0], { ...anchors[1], ...p }, ...anchors.slice(2)],
  ]),
  ["anchors", [...anchors.slice(0, -1), { kind: "gap" }]],
] as [string, unknown][])("rejects invalid %s (%j)", (key, value) => {
  expect(check(recipe({ [key]: value }))).toContainEqual(
    expect.objectContaining({
      level: "error",
      message: expect.stringContaining(key),
    }),
  );
});
it("collects file, feature, field and cross-file errors together", () => {
  const input = parseRecipes([
    { file: "bad.json", text: "{" },
    {
      file: "a.json",
      text: JSON.stringify({
        type: "FeatureCollection",
        features: [null, recipe({ from: 3, reviewed: "yes", confidence: 3 })],
      }),
    },
    { file: "b.json", text: JSON.stringify({ ...fixture, geometry: {} }) },
  ]);
  const { issues } = validate(input, places, layers, polities);
  const messages = issues
    .map((i) => [i.file, i.id, i.message].join(" "))
    .join("\n");
  for (const pattern of [
    /bad.json/,
    /a.json .*Feature/,
    /a.json fictional .*from/,
    /reviewed/,
    /confidence/,
    /b.json fictional .*geometry/,
    /b.json fictional .*duplicate/i,
  ])
    expect(messages).toMatch(pattern);
  expect(check({ type: "FeatureCollection", features: 1 })[0].message).toMatch(
    /features/,
  );
});
it("reports assembly failures and only warns for mostly unsupported rings", () => {
  expect(check(recipe({ anchors: anchors.slice(1) }))[0].message).toMatch(
    /place/,
  );
  const triangle = [anchors[0], anchors[2], anchors[4]];
  expect(check(recipe({ anchors: triangle }))).toEqual([
    {
      file: "0.json",
      id: "fictional",
      level: "warning",
      message: expect.stringMatching(/unsupportedShare/),
    },
  ]);
  expect(
    check(
      recipe({
        anchors: [
          triangle[0],
          triangle[2],
          triangle[1],
          { ...anchors[0], wikidata: "Q999999994" },
        ],
      }),
    ),
  ).toContainEqual(
    expect.objectContaining({
      level: "error",
      message: expect.stringMatching(/self-intersection/),
    }),
  );
});
it("checks overlap only within a theory and intersecting inclusive years", () => {
  const second = { id: "other", from: 2, to: 4 };
  expect(check(fixture, recipe(second))[0].message).toMatch(
    /overlap.*fictional/,
  );
  expect(check(fixture, recipe({ ...second, from: 3 }))).toEqual([]);
  expect(check(fixture, recipe({ ...second, theory: "other" }))).toEqual([]);
  expect(
    check(recipe({ theory: "x" }), recipe({ ...second, theory: "x" }))[0].level,
  ).toBe("error");
});
function square(x: number): Point[] {
  return [
    [x, 0],
    [x + 1, 0],
    [x + 1, 1],
    [x, 1],
    [x, 0],
  ];
}
it("allows shared borders and roundoff but catches containment and partial overlap", () => {
  for (const x of [1, 1 - 1e-12, 2])
    expect(overlaps(square(0), square(x))).toBe(false);
  expect(overlaps(square(0), square(0.9))).toBe(true);
  expect(
    overlaps(square(0), [
      [0.1, 0.1],
      [0.4, 0.1],
      [0.2, 0.3],
      [0.1, 0.1],
    ]),
  ).toBe(true);
});
it("rejects short, open, crossing, touching and backtracking rings", () => {
  expect(ringError(square(0))).toBeUndefined();
  expect(
    ringError([
      [0, 0],
      [1, 0],
      [0, 0],
    ]),
  ).toMatch(/four/);
  expect(ringError(square(0).slice(1))).toMatch(/closed/);
  for (const ring of [
    [
      [0, 0],
      [1, 1],
      [0, 1],
      [1, 0],
      [0, 0],
    ],
    [
      [0, 0],
      [2, 0],
      [2, 1],
      [1, 0],
      [0, 1],
      [0, 0],
    ],
    [
      [0, 0],
      [2, 0],
      [1, 0],
      [1, 1],
      [0, 0],
    ],
    [
      [0, 0],
      [1, 0],
      [2, 0],
      [0, 0],
    ],
  ] as Point[][])
    expect(ringError(ring)).toMatch(/self-intersection/);
});

it("accepts HTTP source URLs and collects each missing place", () => {
  const row = recipe({
    sources: [{ ...sources[0], url: "http://127.0.0.1/example" }],
  });
  expect(check(row)).toEqual([]);
  const input = parseRecipes([{ file: "a.json", text: JSON.stringify(row) }]);
  const { issues } = validate(input, {}, layers, polities);
  expect(issues.map((i) => i.message)).toEqual(
    Object.keys(places)
      .slice(0, 3)
      .map((id) => "Missing place " + id),
  );
});

it("attaches the full base span to matched overlays only", () => {
  const input = parseRecipes([
    { file: "fixture.json", text: JSON.stringify(fixture) },
  ]);

  const { features } = validate(input, places, layers, polities);
  expect(features[0].properties).toMatchObject({
    polityFrom: -6,
    polityTo: 10,
  });
});

it("uses the whole enclosing coast for a place + coast island without a connector", () => {
  const island = recipe({
    anchors: [anchors[0], { kind: "coast", source: sources[0].url }],
    replaces: [],
  });
  const run = (coasts: Point[][]) =>
    validate(
      parseRecipes([{ file: "island.json", text: JSON.stringify(island) }]),
      places,
      { ...layers, coasts },
      polities,
    );
  const ring: Point[] = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
    [-1, -1],
  ];
  for (const coast of [ring, ring.slice().reverse()]) {
    const result = run([coast]);
    expect(result.issues).toEqual([]);
    expect(result.features[0].geometry?.coordinates).toEqual([coast]);
    expect(result.features[0].properties).toMatchObject({
      unsupportedShare: 0,
      segments: [{ anchor: 1, start: 0, end: 4, unsupported: false }],
    });
  }
  expect(run([ring.slice(1)]).issues[0].message).toMatch(/closed/);
  expect(run([ring.map(([x, y]) => [x + 3, y])]).issues[0].message).toMatch(
    /inside/,
  );
  expect(
    check(recipe({ anchors: [anchors[0], anchors[2]] }))[0].message,
  ).toMatch(/three/);
});

it("requires relabel targets, evidence and a mask and forbids mixed modes", () => {
  for (const change of [
    { replaces: [] },
    { sources: [] },
    { anchors: [] },
    { clipOnly: true, theory: "x", wikidata: undefined },
    { removeOnly: true, theory: "x", anchors: [], wikidata: undefined },
  ]) {
    expect(
      check(recipe({ relabel: true, ...change })).some(
        (i) => i.level === "error",
      ),
    ).toBe(true);
  }
  expect(check(recipe({ relabel: true }))).toEqual([]);
});

it("compares clipped footprints even when the masks overlap", async () => {
  const { relabelConflicts } = await import("../scripts/overlay/validate");
  const build = (second: string) => {
    const input = parseRecipes(
      [
        recipe({ relabel: true }),
        recipe({ id: "second", relabel: true, replaces: [second] }),
      ].map((r, i) => ({ file: String(i), text: JSON.stringify(r) })),
    );
    const result = validate(
      input,
      places,
      layers,
      new Map([...polities, ["Q30", { polityFrom: 1, polityTo: 2 }]]),
    );
    expect(result.issues).toEqual([]);
    return result.features;
  };
  const row = (id: string, left: number) => ({
    properties: { id, wikidata: id },
    geometry: {
      type: "Polygon" as const,
      coordinates: [
        [
          [left, 0],
          [left, 2],
          [left + 1, 2],
          [left + 1, 0],
          [left, 0],
        ],
      ],
    },
  });
  const base = [row("Q999999990", 0), row("Q30", 1)];
  expect(relabelConflicts(build("Q30"), base)).toEqual([]);
  expect(relabelConflicts(build("Q999999990"), base)).toHaveLength(1);
});
