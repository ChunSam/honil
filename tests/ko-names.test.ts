import { expect, test } from "vitest";
import {
  collectPolities,
  resolveName,
  topMissing,
  retryDelay,
} from "../scripts/fetch-ko-names.ts";
import { displayName } from "../src/data/names";

function row(Wikidata?: string | null, Area = 1, Type = "POLITY") {
  return {
    properties: {
      Wikidata,
      Area,
      Type,
      Name: "Example " + Area,
      Wikipedia: "Example_" + Area,
    },
  };
}

test("collects distinct polity IDs only", () => {
  expect([
    ...collectPolities([
      row("Q1"),
      row("Q1"),
      row("Q2", 1, "REGION"),
      row(),
      row(null),
      row(""),
    ]).keys(),
  ]).toEqual(["Q1"]);
});

test("ranks missing IDs by maximum area, retaining that row's name and slug", () => {
  const rows = collectPolities([
    row("Q1", 5),
    row("Q2", 3),
    row("Q3", 10),
    row("Q2", 6),
    row("Q2"),
    row("Q4", 2),
  ]);
  expect(topMissing(rows, { Q3: "가" }, 2)).toEqual([
    { id: "Q2", area: 6, en: "Example 6", wikipedia: "Example_6" },
    { id: "Q1", area: 5, en: "Example 5", wikipedia: "Example_5" },
  ]);
});

const sitelinks = { kowiki: { title: "가 (국가)" } };
const labels = { ko: { value: "가" }, en: { value: "A" } };
test("prefers the Korean label, then the complete sitelink, never English", () => {
  const response = {
    entities: {
      Q1: { labels, sitelinks },
      Q2: { sitelinks },
      Q3: { labels: { en: labels.en } },
      Q4: { missing: "" },
    },
  };
  expect(resolveName("Q1", response)).toEqual({ ko: "가", source: "label" });
  expect(resolveName("Q2", response)).toEqual({
    ko: "가 (국가)",
    source: "kowiki",
  });
  for (const id of ["Q3", "Q4", "Q5"])
    expect(resolveName(id, response)).toEqual({ source: "missing" });
});

test("resolves a merged ID via the target or a target returned under the original key", () => {
  const redirects = { from: "Q1", to: "Q2" };
  for (const response of [
    { entities: { Q1: { redirects }, Q2: { labels } } },
    { redirects: [redirects], entities: { Q2: { labels } } },
    { entities: { Q1: { id: "Q2", redirects, labels } } },
  ]) {
    expect(resolveName("Q1", response)).toEqual({ ko: "가", source: "label" });
  }
});

test("honours both Retry-After formats and exponential backoff", () => {
  expect(retryDelay(0, "12", 0)).toBe(12000);
  expect(retryDelay(1, new Date(9000).toUTCString(), 0)).toBe(9000);
  expect(retryDelay(3, null, 0)).toBe(8000);
});

test("displays Korean or the original polity name", () => {
  expect(displayName("Q1", "A", { Q1: "가" })).toBe("가");
  expect(displayName("Q2", "B", {})).toBe("B");
  expect(displayName("constructor", "C", {})).toBe("C");
});

test("includes slug IDs for the manual layer only, using the epoch slug", () => {
  expect([...collectPolities([row(null, 5), row("Q1")], true).keys()]).toEqual([
    "example-5",
    "Q1",
  ]);
});
