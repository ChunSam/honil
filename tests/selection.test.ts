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

// Chrome before 120 and Safari before 17 have no URL.canParse. The error cut
// every overlay and theory from the map there.
test("reads sources without URL.canParse", () => {
  const canParse = URL.canParse;
  Reflect.deleteProperty(URL, "canParse");
  try {
    expect(sourceUrl("https://example.invalid/")).toBe(
      "https://example.invalid/",
    );
    expect(sourceUrl("no address")).toBeUndefined();
  } finally {
    URL.canParse = canParse;
  }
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
test("matches the reviewed Silla alias only after exact IDs", () => {
  const early = { ...row, id: "Q28456" },
    late = { ...next, id: "Q715257" };
  expect(selectionInEpoch(early, [late])).toEqual({ row: late, present: true });
  expect(selectionInEpoch(late, [early, late])?.row).toBe(late);
  expect(selectionInEpoch(early, [{ ...early, id: "Q28428" }])?.present).toBe(
    false,
  );
});
import { historyFeature } from "../src/data/history";
import { comparisonFeatures } from "../src/data/changes";
test.each([1392, 1449])(
  "prefers the general account for Joseon in %i and preserves a selected fragment",
  (year) => {
    const base = { ...row, id: "Q28179", name: "Joseon" };
    const main = {
      ...base,
      from: year,
      name: "조선",
      overlayId: "joseon-" + year,
    };
    const jeju = { ...main, overlayId: "joseon-" + year + "-jeju" };
    const rows = [jeju, main];
    const features = rows.map((properties) => ({ properties }));
    expect(historyFeature(base.id, features)?.properties).toBe(main);
    expect(selectionInEpoch(base, rows)?.row).toBe(main);
    expect(selectionInEpoch(main, rows)?.row).toBe(main);
    expect(selectionInEpoch(jeju, rows)?.row).toBe(jeju);
    expect(comparisonFeatures([base.id], features)).toEqual(features);
    expect(comparisonFeatures([base.id, "missing"], features)).toBeUndefined();
  },
);
