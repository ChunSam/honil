import { expect, it } from "vitest";
import profiles from "../data-src/profiles.json";
import { profileFor, profileDates } from "../src/data/profiles";
import { spanText } from "../src/panel/selection";
it.each([
  ["Q28370", -37, 668, "평양"],
  ["Q28428", -18, 660, "사비"],
  ["Q28456", -57, 935, "경주"],
  ["Q28322", 698, 926, "상경"],
  ["Q28208", 918, 1392, "개경"],
  ["Q28179", 1392, 1897, "한양"],
] as const)(
  "separates %s history from dataset spans",
  (id, from, to, capital) => {
    const profile = profileFor(id)!;
    expect(profile).toMatchObject({ from, to });
    expect(profile.capital).toContain(capital);
    expect(profileDates(profile)).toContain(
      from < 0 ? "기원전 " + -from + "년" : from + "년",
    );
    expect(profile.sources.length).toBeGreaterThan(1);
    for (const { url } of profile.sources)
      expect(url).toMatch(/^https:\/\/encykorea.aks.ac.kr\/Article\/E\d+$/);
  },
);
it("recognizes the unified Silla record without matching later Baekje or an inherited ID", () => {
  expect(profileFor("Q715257")).toBe(profileFor("Q28456"));
  expect(profileFor("Q698239")).toBeUndefined();
  expect(profileFor("Q28233")).toBeUndefined();
  expect(profileFor("constructor")).toBeUndefined();
});
it("does not call the 347 start of Baekje coverage its founding", () => {
  const row = {
    id: "Q28428",
    wikidata: "Q28428",
    name: "Baekje",
    wikipedia: "",
    polityFrom: 347,
    polityTo: 660,
    from: 475,
    to: 538,
  };
  expect(spanText(row).lifespan).toBe("기본 지도 자료 범위: 347년 ~ 660년");
});
it("distinguishes the gap in base coverage from the end of Goryeo", () => {
  expect(
    spanText({
      id: "Q28208",
      wikidata: "Q28208",
      name: "Goryeo",
      wikipedia: "",
      polityFrom: 922,
      polityTo: 1394,
      from: 936,
      to: 1215,
    }).lifespan,
  ).toContain("1260년 ~ 1362년");
});
it("keeps distinct profiles and cited entries for each account", () => {
  const ids = new Set<string>();
  for (const profile of profiles) {
    expect(ids.has(profile.id)).toBe(false);
    ids.add(profile.id);
    expect(profileFor(profile.id)).toEqual(profile);
    expect(profile.from).toBeLessThan(profile.to);
    expect(profileDates(profile)).toContain(profile.to + "년");
    expect(new Set(profile.sources.map((s) => s.url)).size).toBe(
      profile.sources.length,
    );
    for (const source of profile.sources)
      expect(source.title).toMatch(/^한국민족문화대백과사전 · \S/);
  }
});
it("distinguishes the early Joseon supplement from the base dataset", () => {
  const row = {
    id: "Q28179",
    wikidata: "Q28179",
    name: "조선",
    wikipedia: "",
    polityFrom: 1395,
    polityTo: 1897,
    from: 1392,
    to: 1408,
    source: "overlay" as const,
  };
  expect(spanText(row)).toEqual({
    lifespan: "기본 지도 자료 범위: 1395년 ~ 1897년",
    border: "혼일 보완 경계: 1392년 ~ 1408년",
  });
});
