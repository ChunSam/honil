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
    kind: "place",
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
    geometry,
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
  expect(features[1].geometry).toBeNull();
  expect(reviewSvg(features[1], layers, places, [], base)).toContain("삭제");
});
