import { expect, test } from "vitest";
import {
  confidenceText,
  sourceUrl,
  selectionInEpoch,
  spanText,
} from "../src/panel/selection";

const row = {
  id: "q",
  name: "A",
  from: -4,
  to: 1,
  polityFrom: -8,
  polityTo: 6,
  wikidata: "q",
  wikipedia: "",
};
const next = { ...row, from: 4, to: 6, name: "B" };

test("selection follows the ID across gaps and border changes until closed", () => {
  const missing = selectionInEpoch(row, [{ ...row, id: "other" }]);
  expect(missing).toEqual({ row, present: false });
  expect(selectionInEpoch(missing!.row, [next])).toEqual({
    row: next,
    present: true,
  });
  expect(selectionInEpoch(null, [next])).toBeNull();
});

test("keep the clicked border when several rows share an ID", () => {
  expect(
    selectionInEpoch(row, [{ ...row, from: -8 }, { ...row }])?.row,
  ).toEqual(row);
});

test("formats both inclusive ranges separately", () => {
  expect(spanText(row)).toEqual({
    lifespan: "존속 기간: 기원전 8년 ~ 6년",
    border: "이 경계: 기원전 4년 ~ 1년",
  });
});

test("labels each confidence level in Korean", () => {
  expect([1, 2, 3].map(confidenceText)).toEqual(["추정", "보통", "확실"]);
});

test("only links absolute web sources", () => {
  for (const bad of [
    "javascript:alert(1)",
    "data:text/html,hello",
    "//example.invalid",
    "https://",
  ])
    expect(sourceUrl(bad)).toBeUndefined();
  for (const url of ["https://example.invalid/", "http://example.invalid/"])
    expect(sourceUrl(url)).toBe(url);
});
