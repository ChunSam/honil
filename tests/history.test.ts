import { expect, it } from "vitest";
import { validateHistories } from "../scripts/history/validate.ts";
const row = {
  id: "baekje-sabi",
  polity: "Q28428",
  from: 538,
  to: 660,
  precision: "year",
  kind: "capital",
  title_ko: "사비",
  capital: "buyeo",
  event: "baekje-sabi",
  source: "https://encykorea.aks.ac.kr/Article/E0022355",
  confidence: 3,
  reviewed: true,
};
it.each([
  { from: 0 },
  { to: 537 },
  { polity: "missing" },
  { source: "javascript:alert(1)" },
  { source: "https://example.org" },
  { capital: "gongju" },
  { event: "missing" },
  { event: "fall-of-baekje" },
  { lat: 37, lng: 127 },
  { confidence: 4 },
  { precision: "unknown" },
  { precision: "approximate" },
  { from: 538, to: 661 },
])("rejects invalid history %j", (patch) =>
  expect(() => validateHistories([{ ...row, ...patch }])).toThrow(),
);
it("rejects duplicates and excludes pending claims", () => {
  expect(() => validateHistories([row, row])).toThrow();
  expect(validateHistories([row])).toEqual([row]);
  expect(validateHistories([{ ...row, reviewed: false }])).toEqual([]);
});
it("preserves traditional and uncertain dates", () => {
  const item = { ...row, capital: undefined, event: undefined };
  for (const [from, precision] of [
    [-18, "traditional"],
    [null, "unknown"],
    [475, "approximate"],
  ]) {
    const data = { ...item, from, to: from, precision, confidence: 1 };
    expect(validateHistories([data])).toEqual([data]);
  }
});
import profiles from "../data-src/profiles.json";
import histories from "../data-src/histories.json";
it("covers all six reviewed profiles with distinct historical boundaries", () => {
  const items = validateHistories(histories);
  for (const p of profiles) {
    const series = items.filter((r) => r.polity === p.id);
    expect(series[0]).toMatchObject({ kind: "origin", from: p.from });
    expect(series.at(-1)).toMatchObject({
      kind: "end",
      from: p.name_ko === "조선" ? 1910 : p.to,
    });
    expect(series.some((r) => r.from === p.to)).toBe(true);
  }
  expect(items.find((r) => r.from === 785)?.precision).toBe("approximate");
  expect(items.find((r) => r.from === null)?.precision).toBe("unknown");
  expect(items.find((r) => r.from === 1270)?.event).toBe("return-to-gaegyeong");
  const marker = (y: number) =>
    items.find((r) => r.capital && r.from! <= y && r.to! >= y)?.capital;
  expect([474, 475, 537, 538, 660, 661].map(marker)).toEqual([
    undefined,
    "gongju",
    "gongju",
    "buyeo",
    "buyeo",
    undefined,
  ]);
});
import { milestones, when } from "../src/data/history";
it("uses precise, traditional, approximate and undated labels without inventing a pin", () => {
  const rows = validateHistories(histories);
  expect(when(rows[0])).toContain("건국 전승");
  expect(when(rows.find((r) => r.from === 785)!)).toContain("무렵");
  expect(when(rows.find((r) => r.from === null)!)).toBe("연도 미상");
  expect(when(rows.find((r) => r.capital === "buyeo")!)).toBe("538년 ~ 660년");
  expect(milestones(rows, "Q715257")).toEqual(milestones(rows, "Q28456"));
  expect(milestones(rows, "missing")).toEqual([]);
  expect(
    milestones(
      rows.map((r) => ({ ...r, reviewed: false })),
      "Q28428",
    ),
  ).toEqual([]);
});
import { findHistories, historyFeature } from "../src/data/history";
it("finds histories even without a polygon and uses audited aliases", () => {
  expect(findHistories("고려").map((p) => p.id)).toEqual(["Q28208"]);
  expect(findHistories("통일 신라").map((p) => p.id)).toEqual(["Q28456"]);
  expect(findHistories("가야")).toEqual([]);
  expect(historyFeature("Q28208", [])).toBeUndefined();
  expect(
    historyFeature("Q28456", [{ properties: { id: "Q715257" } }])?.properties
      .id,
  ).toBe("Q715257");
});
import { relationships } from "../src/data/history";
import raw from "../data-src/theories.json";
import { theoryRegistry } from "../scripts/overlay/validate";
const theories = theoryRegistry.parse(raw);
import { comparisonYears } from "../src/data/changes";
it("distinguishes alias, disputed frontier and sourced succession", () => {
  const rows = validateHistories(histories);
  const links = (id: string) => relationships(rows, id, theories);
  expect(links("Q715257").map((r) => r.kind)).toEqual(["identity", "frontier"]);
  expect(links("Q28456")[1].interpretations).toHaveLength(2);
  expect(relationships(rows, "Q28456", [])).toHaveLength(1);
  expect(links("Q28208")).toEqual(links("Q28179"));
  expect(links("Q28208")[0]).toMatchObject({
    from: "Q28208",
    to: "Q28179",
    year: 1392,
  });
  expect(
    relationships(
      rows.filter((r) => r.id !== "joseon-start"),
      "Q28208",
      theories,
    ),
  ).toEqual([]);
  expect(
    relationships(
      rows.map((r) => ({ ...r, source: "" })),
      "Q28456",
      theories,
    ),
  ).toEqual([]);
  expect(links("Q28428")).toEqual([]);
  expect(comparisonYears("founding-of-joseon")).toEqual([1391, 1392]);
  expect(comparisonYears("fall-of-hanseong")).toEqual([475, 476]);
  expect(comparisonYears("unknown")).toBeUndefined();
});
import { playbackYears } from "../src/data/history";
it("offers only sourced, exact forward ranges within one history", () => {
  const rows = validateHistories(histories);
  const range = (name: string) =>
    playbackYears(
      rows,
      rows.find((r) => r.id === name)!,
    );
  expect(range("ungjin")).toEqual([475, 538]);
  expect(range("sabi")).toEqual([538, 660]);
  expect(range("gungnae")).toBeUndefined();
  expect(range("baekje-start")).toBeUndefined();
  expect(range("baekje-end")).toBeUndefined();
  expect(range("donggyeong")).toBeUndefined();
});
import { milestoneCamera } from "../src/data/history";
import catalogue from "../data-src/events/events.json";
import type { HistoryEvent } from "../src/data/events";
it("frames only a milestone's documented event in a playback preview", () => {
  const rows = validateHistories(histories);
  const joseon = rows.find((r) => r.id === "joseon-start")!;
  const events = catalogue as HistoryEvent[];
  expect(milestoneCamera(joseon, events)).toBe("37.971667,126.552778,0.200000");
  expect(milestoneCamera({ ...joseon, reviewed: false }, events)).toBeNull();
  expect(milestoneCamera({ ...joseon, from: 1391 }, events)).toBeNull();
  expect(
    milestoneCamera(
      rows.find((r) => r.id === "sanggyeong")!,
      events,
    ),
  ).toBeNull();
});
