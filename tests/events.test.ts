import { expect, it } from "vitest";
import { validateEvents } from "../scripts/events/validate.ts";
const row = {
  id: "test-event",
  year: 475,
  region: "east",
  title_ko: "제목",
  summary_ko: "첫 문장입니다. 둘째 문장입니다.",
  place_ko: "서울",
  place_wikidata: "Q8684",
  lat: 37.56,
  lng: 126.99,
  sources: [
    { title: "자료", url: "https://encykorea.aks.ac.kr/Article/E0071958" },
  ],
};
const parse = (...rows: unknown[]) =>
  validateEvents(rows, { Q8684: [126.99, 37.56] });
it("orders inclusive year boundaries and allows rounding and three sentences", () => {
  expect(
    parse(
      { ...row, year: 2024 },
      {
        ...row,
        id: "early",
        year: -3000,
        lat: 37.560001,
        summary_ko: "하나! 둘? 셋.",
      },
    ).map((e) => e.year),
  ).toEqual([-3000, 2024]);
});
it("requires unique ids", () =>
  expect(() => parse(row, row)).toThrow(/Duplicate/));
it.each([
  { id: "Bad_id" },
  { region: "asia" },
  { year: 0 },
  { year: -3001 },
  { year: 2025 },
  { year: 1.2 },
  { lat: 91 },
  { lng: -181 },
  { lat: 37.57 },
  { lng: 127 },
  { place_wikidata: "Q1" },
  { place_wikidata: "8684" },
  { summary_ko: "한 문장..." },
  { summary_ko: "하나. 둘. 셋. 넷." },
  { summary_ko: "3.1 운동이다." },
  { map_note: { text_ko: " ", year: 480 } },
  { map_note: { text_ko: "설명", year: 475 } },
  { map_note: { text_ko: "설명", year: 501 } },
  { sources: [] },
  ...[
    "ftp://example.com",
    "https://ko.wikipedia.org/wiki/서울",
    "https://en.wikipedia.org/wiki/Seoul",
    "https://encykorea.aks.ac.kr.example.org",
  ].map((url) => ({ sources: [{ title: "자료", url }] })),
])("rejects %j", (patch) =>
  expect(() => parse({ ...row, ...patch })).toThrow(),
);
it("accepts a map note that names a year near the event", () =>
  expect(
    parse({ ...row, map_note: { text_ko: "설명", year: 500 } }),
  ).toHaveLength(1));
it("allows secondary Wikipedia only for world history", () => {
  const wiki = { title: "Wiki", url: "https://en.wikipedia.org/wiki/Rome" };
  const world = {
    ...row,
    region: "west",
    place_ko: "로마",
    place_wikidata: "Q220",
    lat: 41.89,
    lng: 12.48,
  };
  const places = { Q220: [12.48, 41.89] as [number, number] };
  expect(() =>
    validateEvents([{ ...world, sources: [wiki] }], places),
  ).toThrow();
  expect(
    validateEvents(
      [
        {
          ...world,
          sources: [wiki, { title: "History", url: "http://example.org" }],
        },
      ],
      places,
    ),
  ).toHaveLength(1);
  expect(() => parse({ ...row, sources: [wiki, ...row.sources] })).toThrow();
});
it("restricts sources for Korean places and Korean history abroad", () => {
  for (const [id, qid] of [
    ["baekje-sabi", "Q491098"],
    ["founding-of-goryeo", "Q12619041"],
    ["later-three-kingdoms-unification", "Q42073"],
    ["founding-of-balhae", "Q713307"],
    ["korean-provisional-government", "Q8686"],
  ]) {
    expect(() =>
      validateEvents(
        [
          {
            ...row,
            id,
            place_wikidata: qid,
            sources: [{ title: "Encyclopedia", url: "https://example.org" }],
          },
        ],
        { [qid]: [row.lng, row.lat] },
      ),
    ).toThrow(/Korean history/);
  }
});
