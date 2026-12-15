import manual from "../data-src/names-ko-manual.json";
import { expect, test } from "vitest";
import {
  mergeNames,
  ambiguities,
  largestActive,
} from "../scripts/manual-names.ts";

const entry = {
  id: "Q1",
  en: "One",
  ko: "하나",
  kind: "override",
  method: "kowiki",
  source: "https://ko.wikipedia.org/wiki/남제",
};
const ids = new Set(["Q1", "two"]);
test("manual names win without mutating Wikidata and include slug IDs", () => {
  const base = { Q1: "일" };
  expect(
    mergeNames(
      base,
      [entry, { ...entry, id: "two", kind: "missing", ko: "둘" }],
      ids,
    ),
  ).toEqual({ Q1: "하나", two: "둘" });
  expect(base.Q1).toBe("일");
});
test.each([
  [entry, entry],
  [{ ...entry, ko: "  " }],
  [{ ...entry, source: undefined }],
  [{ ...entry, source: "ftp://example.org" }],
  [{ ...entry, source: "https://" }],
  [{ ...entry, method: "other" }],
  [{ ...entry, kind: "other" }],
  [{ ...entry, id: "Q3" }],
  [{ ...entry, method: "transliteration" }],
])("rejects invalid input %j", (...entries) => {
  expect(() => mergeNames({}, entries, ids)).toThrow();
});
const spans = [
  { id: "A", from: -5, to: -3, area: 3 },
  { id: "A", from: 2, to: 6, area: 4 },
  { id: "B", from: -3, to: -1, area: 1 },
  { id: "C", from: 0, to: 1, area: 5 },
];
test("uses inclusive, actual intervals and reports each distinct pair once", () => {
  expect(
    ambiguities({ A: "진", B: "진", C: "진" }, [...spans, ...spans]),
  ).toEqual([{ ko: "진", ids: ["A", "B"] }]);
});
test("reports both the wrong ID and its overlap with the real polity", () => {
  expect(
    ambiguities({ Q423: "북한", Q1141471: "북한" }, [
      { id: "Q423", from: 1, to: 3 },
      { id: "Q1141471", from: 2, to: 2 },
    ]),
  ).toEqual([
    { ko: "북한", ids: ["Q1141471"] },
    { ko: "북한", ids: ["Q1141471", "Q423"] },
  ]);
});
test("reserves Korean terms for the corresponding IDs", () => {
  const names = {
    Q423: "북한",
    Q884: "남한",
    Q28179: "조선",
    A: "북한",
    B: "남한",
    C: "한국",
    D: "조선",
  };
  const rows = Object.keys(names).map((id, from) => ({ id, from, to: from }));
  expect(
    ambiguities(names, rows)
      .map((x) => x.ids)
      .sort(),
  ).toEqual([["A"], ["B"], ["C"], ["D"]]);
  expect(ambiguities({ Q884: "한국" }, rows)).toEqual([]);
});
test("ranks distinct active IDs by largest active area before limiting", () => {
  expect(
    largestActive([...spans, { ...spans[0], area: 2 }], -3, 2).map((p) => p.id),
  ).toEqual(["A", "B"]);
});
test("uses the reserved short name and distinguishes party control from state names", () => {
  const names = mergeNames({}, manual, new Set(manual.map((x) => x.id)));
  expect(names).toMatchObject({
    Q423: "북한",
    Q17427: "중국공산당 지배 지역",
    Q31113: "중국국민당 지배 지역",
  });
});
