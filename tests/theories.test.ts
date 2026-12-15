import { geoContains } from "d3-geo";
import { borderPaths } from "../src/globe/borders";
import registry from "../data-src/theories.json";
import { readFileSync, readdirSync } from "node:fs";

import {
  activeGroups,
  effectiveTheory,
  parseTheoryChoices,
  writeTheoryChoices,
} from "../src/data/theories.ts";
import { it, expect } from "vitest";
import {
  parseRecipes,
  validate,
  theoryRegistry,
} from "../scripts/overlay/validate.ts";
import fixture from "./fixtures/overlay.json";
import {
  activeOverlays,
  mergeYear,
  runtimeOverlays,
} from "../src/data/merge.ts";
import { reviewSvg } from "../scripts/overlay/review.ts";
import type { Point } from "../scripts/overlay/assemble.ts";
// Keep unrelated controls outside the synthetic masks.
const distant = {
  type: "Polygon" as const,
  coordinates: [
    [
      [10, 0],
      [10, 1],
      [11, 1],
      [10, 0],
    ],
  ],
};
const main = {
  id: "nangnang-peninsula",
  group: "nangnang",
  group_name_ko: "낙랑군의 위치",
  name_ko: "한반도설",
  description_ko: "첫 문장입니다. 다음 문장입니다.",
  default: true,
  from: -107,
  to: -83,
  sources: [{ title: "자료", url: "https://example.org" }],
};
const other = { ...main, id: "nangnang-liaodong", default: false };
it.each([
  [main, { ...other, id: main.id }],
  [{ ...main, description_ko: "짧아요." }],
  [{ ...main, description_ko: "가. 나. 다. 라." }],
  [other],
  [main, { ...other, default: true }],
  [main, { ...other, group: "new" }],
  [main, { ...other, group_name_ko: "다른 질문" }],
  [{ ...main, id: "BAD_id" }],
  [{ ...main, to: -108 }],
  [{ ...main, sources: [] }],
])("rejects invalid theory groups %#", (...rows) => {
  expect(theoryRegistry.safeParse(rows).success).toBe(false);
});
const places: Record<string, Point> = { Q1: [0, 0], Q2: [1, 0], Q3: [0, 1] };
const layers = { rivers: [], coasts: [] };
const polygon = {
  ...fixture.properties,
  wikidata: undefined,
  from: -107,
  to: -83,
  theory: main.id,
  replaces: ["Q28405"],
  anchors: Object.keys(places).map((wikidata) => ({
    kind: "place" as const,
    wikidata,
    name_ko: "지점",
    source: "https://example.org",
  })),
};
const removal = {
  ...polygon,
  id: "remove",
  theory: other.id,
  removeOnly: true,
  anchors: [],
};
function check(...props: object[]) {
  const input = parseRecipes(
    props.map((properties, i) => ({
      file: i + ".json",
      text: JSON.stringify({ ...fixture, properties }),
    })),
  );
  return validate(
    input,
    places,
    layers,
    new Map([["Q28405", { polityFrom: -197, polityTo: -92 }]]),
    new Map(),
    theoryRegistry.parse([main, other]),
  );
}
it.each([
  { theory: "missing" },
  { from: -108 },
  { to: -82 },
  { removeOnly: false },
  { anchors: polygon.anchors },
  { replaces: [] },
  { confidence: 2 },
  { theory: null },
])("rejects invalid removal %j", (changes) => {
  expect(
    check({ ...removal, ...changes }).issues.some((i) => i.level === "error"),
  ).toBe(true);
});
it("filters competing drafts at 100 BCE and removes only the stale row", () => {
  const { features, issues } = check(polygon, removal);
  expect(issues.filter((i) => i.level === "error")).toEqual([]);
  expect(features).toHaveLength(2);
  expect(activeOverlays(features, -100, null)).toEqual([]);
  expect(activeOverlays(features, -100, "nangnang-peninsula")).toEqual([
    features[0],
  ]);
  expect(activeOverlays(features, -100, other.id)).toEqual([features[1]]);
  expect(runtimeOverlays(features, false)).toEqual([]);
  const geometry = features[0].geometry!;
  const base = ["Q7209", "Q28405"].map((id) => ({
    type: "Feature" as const,
    geometry: id === "Q7209" ? distant : geometry,
    properties: {
      ...polygon,
      id,
      wikidata: id,
      name: id,
      wikipedia: "",
      polityFrom: -197,
      polityTo: -92,
    },
  }));
  expect(
    mergeYear(base, features, -100, other.id).map((f) => f.properties.id),
  ).toEqual(["Q7209"]);
  const defaultId = effectiveTheory([other, main], new Map()).id;
  const rows = mergeYear(base, features, -100, new Set([defaultId]));
  expect(rows.map((f) => f.properties.id)).toEqual(["Q7209", polygon.id]);
  expect(rows[1].properties.theory).toBe(main.id);
  expect(features[1].geometry).toBeNull();
  expect(reviewSvg(features[1], layers, places, [], base)).toContain("삭제");
});

it("activates the whole group over the union of inclusive theory ranges", () => {
  const later = { ...other, from: -80, to: -70 };
  const groups = (year: number) => activeGroups([main, later], year);
  for (const year of [-107, -83, -80, -70])
    expect(groups(year)).toEqual([[main, later]]);
  for (const year of [-108, -81, -69]) expect(groups(year)).toEqual([]);
});

it("resolves independent choices and falls back to the group default", () => {
  const second = { ...main, group: "second", id: "second-default" };
  const choices = new Map([
    [main.group, other.id],
    [second.group, main.id],
  ]);
  const groups = activeGroups([other, second, main], -100);
  const ids = new Set(
    groups.map((group) => effectiveTheory(group, choices).id),
  );
  expect(ids).toEqual(new Set([other.id, second.id]));
  const { features } = check(polygon, removal);
  const extra = {
    ...features[0],
    properties: { ...features[0].properties, theory: second.id },
  };
  expect(activeOverlays([...features, extra], -100, ids)).toEqual([
    features[1],
    extra,
  ]);
});

it("uses the textbook theory when the query has no theory parameter", () => {
  const group = [other, main];
  const choices = parseTheoryChoices(new URLSearchParams("year=-100"), group);
  expect(effectiveTheory(group, choices)).toBe(main);
});

it("ignores malformed and unknown ids and uses the last valid choice per group", () => {
  const group = [main, other];
  const params = new URLSearchParams(
    `theory=,${main.id},unknown,${other.id},%ZZ,%20${main.id},`,
  );
  const choices = parseTheoryChoices(params, group);
  expect(effectiveTheory(group, choices)).toBe(other);
  writeTheoryChoices(params, group, choices);
  expect(params.getAll("theory")).toEqual([other.id]);

  params.set("theory", `${other.id},${main.id}`);
  const reset = parseTheoryChoices(params, group);
  expect(effectiveTheory(group, reset)).toBe(main);
  writeTheoryChoices(params, group, reset);
  expect(params.has("theory")).toBe(false);
});

it("keeps independent choices in a shared link outside the active years", () => {
  const second = { ...main, group: "second", id: "second-default" };
  const alternate = { ...second, id: "second-other", default: false };
  const theories = [main, other, second, alternate];
  const params = new URLSearchParams("year=-100&camera=39,125,1");
  const choices = new Map([
    [main.group, other.id],
    [second.group, alternate.id],
  ]);
  params.set("year", "476");
  expect(activeGroups(theories, 476)).toEqual([]);
  writeTheoryChoices(params, theories, choices);
  expect(params.getAll("theory")).toEqual([`${other.id},${alternate.id}`]);
  expect(params.get("year")).toBe("476");
  expect(params.get("camera")).toBe("39,125,1");
  const restored = parseTheoryChoices(
    new URLSearchParams(params.toString()),
    theories,
  );
  expect(
    activeGroups(theories, -100).map((group) =>
      effectiveTheory(group, restored),
    ),
  ).toEqual([other, alternate]);
  restored.set(main.group, main.id);
  writeTheoryChoices(params, theories, restored);
  expect(params.get("theory")).toBe(alternate.id);
});

const registered = theoryRegistry.parse(registry);
const groupsAt = (year: number) => activeGroups(registered, year);
it("registers three independent questions with one default each", () => {
  expect(
    registered
      .filter((t) => t.default)
      .map((t) => t.id)
      .sort(),
  ).toEqual([
    "goguryeo-south-bay",
    "nangnang-peninsula",
    "silla-north-daedong",
  ]);
  expect(groupsAt(-100).map((g) => g[0].group)).toEqual(["nangnang"]);
  for (const year of [479, 500])
    expect(groupsAt(year).map((g) => g[0].group)).toEqual(["goguryeo-south"]);
  for (const year of [676, 700, 734])
    expect(groupsAt(year).map((g) => g[0].group)).toEqual(["silla-north"]);
  for (const year of [675, 735, 740]) expect(groupsAt(year)).toEqual([]);
});

it("switches only Silla and keeps the same unconditional outline after 734", () => {
  const dir = "data-src/overlay/";
  const input = parseRecipes(
    readdirSync(dir)
      .filter((f) => f.startsWith("unified-silla-"))
      .map((file) => ({ file, text: readFileSync(dir + file, "utf8") })),
  );
  expect(input.issues).toEqual([]);
  // Exercise real periods and replacements with small, offline stand-in rings.
  const outline = input.rows.find(
    (r) => r.id === "unified-silla-682",
  )!.properties!;
  const continuation = input.rows.find(
    (r) => r.properties?.from === 735,
  )!.properties!;
  expect(continuation).toEqual({
    ...outline,
    id: "unified-silla-682-from-735",
    from: 735,
    to: 747,
    theory: null,
  });
  for (const row of input.rows) {
    const anchors = polygon.anchors.map((a, i) =>
      i === 2 && row.period?.theory === "silla-north-yeseong"
        ? { ...a, wikidata: "Q4" }
        : a,
    );
    row.anchors = anchors;
    row.properties!.anchors = anchors;
  }
  const spans = new Map(
    ["Q28456", "Q28370", "Q715257"].map((id) => [
      id,
      { polityFrom: 676, polityTo: 747 },
    ]),
  );
  const { features, issues } = validate(
    input,
    { ...places, Q4: [0, 2] },
    layers,
    spans,
    new Map(),
    registered,
  );
  expect(issues.filter((i) => i.level === "error")).toEqual([]);
  const base = ["Q9683", "Q715257"].map((id) => ({
    type: "Feature" as const,
    geometry: id === "Q9683" ? distant : features[0].geometry!,
    properties: {
      ...polygon,
      id,
      wikidata: id,
      name: id,
      wikipedia: "",
      polityFrom: 676,
      polityTo: 747,
    },
  }));
  const choices = parseTheoryChoices(
    new URLSearchParams("theory=silla-north-yeseong"),
    registered,
  );
  const ids = (year: number, selection = new Map<string, string>()) =>
    new Set(groupsAt(year).map((g) => effectiveTheory(g, selection).id));
  const normal = mergeYear(base, features, 700, ids(700));
  const alternate = mergeYear(base, features, 700, ids(700, choices));
  expect(normal.map((f) => f.properties.id)).toEqual(["Q9683", "Q715257"]);
  expect(alternate.map((f) => f.properties.id)).toEqual(["Q9683", "Q715257"]);
  expect(normal[0]).toEqual(alternate[0]);
  expect(normal[1].properties.overlayId).toBe("unified-silla-682");
  expect(alternate[1].properties.overlayId).toBe("unified-silla-682-yeseong");
  expect(normal[1].geometry).not.toEqual(alternate[1].geometry);
  const available = activeGroups(
    registered,
    700,
    features.filter((f) => f.properties.theory !== "silla-north-yeseong"),
  );
  expect(effectiveTheory(available[0], choices).id).toBe("silla-north-daedong");
  for (const year of [735, 740, 747]) {
    const active = activeOverlays(
      runtimeOverlays(features, false),
      year,
      ids(year, choices),
    );
    expect(active.map((f) => f.properties.theory)).toEqual([null]);
    expect(active[0].properties.from).toBe(735);
    expect(active[0].geometry).toEqual(
      activeOverlays(features, 700, ids(700))[0].geometry,
    );
  }
});

it.each([0, 2, 3, 1.5])("rejects an invalid theory cutoff %s", (theoryTo) => {
  const properties = { ...fixture.properties, theory: main.id, theoryTo };
  expect(
    parseRecipes([
      { file: "split.json", text: JSON.stringify({ ...fixture, properties }) },
    ]).issues,
  ).toContainEqual(expect.objectContaining({ level: "error" }));
});

it.each([
  { wikidata: "Q1" },
  { replaces: [] },
  { theory: null },
  { confidence: 2 },
  { removeOnly: true, anchors: [] },
])("rejects ambiguous clipping recipes %j", (changes) => {
  expect(
    check({ ...polygon, clipOnly: true, ...changes }).issues.some(
      (i) => i.level === "error",
    ),
  ).toBe(true);
});

it("subtracts the Han buffer only from both named base rows during the comparison", () => {
  const file = "goguryeo-south-han.json";
  const input = parseRecipes([
    { file, text: readFileSync("data-src/overlay/" + file, "utf8") },
  ]);
  const row = input.rows[0];
  row.anchors = row.properties!.anchors = polygon.anchors;
  const ids = ["Q28370", "Q28428", "Q28456", "Q28084"];
  const { features, issues } = validate(
    input,
    places,
    layers,
    new Map(ids.map((id) => [id, { polityFrom: 400, polityTo: 550 }])),
    new Map(),
    registered,
  );
  expect(issues).toEqual([expect.objectContaining({ level: "warning" })]);
  const base = ids.map((id, i) => ({
    type: "Feature" as const,
    properties: {
      id,
      wikidata: id,
      from: 470,
      to: 510,
      polityFrom: 400,
      polityTo: 550,
      name: id,
      wikipedia: "",
    },
    geometry:
      i > 1
        ? distant
        : {
            type: "Polygon" as const,
            coordinates: [
              [
                [-2, -2],
                [-2, 2 + i],
                [2, 2 + i],
                [2, -2],
                [-2, -2],
              ],
            ],
          },
  }));
  const select = (year: number, choice: string) =>
    mergeYear(base, features, year, choice);
  for (const year of [478, 479, 500, 501, 551]) {
    const normal = select(year, "goguryeo-south-bay");
    const alt = select(year, "goguryeo-south-han");
    if (year < 479 || year > 500) {
      expect(alt).toEqual(normal);
      expect(groupsAt(year)).toEqual([]);
      continue;
    }
    expect(alt.map((f) => f.properties.id)).toEqual(ids);
    expect(alt.slice(2)).toEqual(normal.slice(2));
    for (const [i, f] of alt.slice(0, 2).entries()) {
      expect(f.geometry.coordinates).toHaveLength(2);
      expect(geoContains(f, [0.2, 0.2])).toBe(false);
      expect(geoContains(f, [-1, 1])).toBe(true);
      expect(borderPaths(f).map((path) => path.dashed)).toEqual([false, true]);
      expect([f.properties.from, f.properties.to]).toEqual([479, 500]);
      expect(f.properties.reviewed).toBe(row.properties!.reviewed);
      expect(f.properties.overlayId).not.toBe(alt[1 - i].properties.overlayId);
      expect(normal[i].geometry.coordinates).toHaveLength(1);
    }
  }
  expect(
    activeGroups(registered, 500, runtimeOverlays(features, false))[0].map(
      (t) => t.id,
    ),
  ).toEqual(
    row.properties!.reviewed
      ? ["goguryeo-south-bay", "goguryeo-south-han"]
      : ["goguryeo-south-bay"],
  );
});
