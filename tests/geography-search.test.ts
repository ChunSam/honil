import { expect, it } from "vitest";
import { searchGeography } from "../src/panel/search";
import dates from "../data-src/geography-dates.json";
import cities from "../data-src/cities.json";
import recipes from "../data-src/rivers.json";
const rivers = recipes.map((r) => ({
  ...r,
  lng: 0,
  lat: 0,
  lines: [],
  simple: [],
  source: "",
}));
it("matches aliases, roles, Hangul and historic names without losing the ordinary destination", () => {
  const find = (q: string) =>
    searchGeography({ rivers, cities, dates }, q, { Q28428: "백제" });
  expect(find("황 하")[0].location.ko).toBe("황허강");
  expect(find("웅 진".normalize("NFD"))[0].location.ko).toBe("공주");
  expect(find("백제 수도 538")[0].location.ko).toBe("부여");
  expect(find("사비")[0].roles[0].from).toBe(538);
  expect(find("한강")[0].location.id).toBe("han");
  expect(find("한강")).toHaveLength(2);
});
it("finds a route by stop, mode, year and alias with its evidence period", () => {
  const find = (q: string) => searchGeography({ rivers, cities, dates }, q, {});
  expect(find("하카타")[0].location.ko).toBe("신안선의 교역");
  expect(find("1323 해로")[0].location.id).toBe("sinan");
  expect(find("충주 육로")[0].location.id).toBe("yeongnam");
  expect(find("영남로")[0].detail).toContain("1894");
  expect(find("문경새재")[0].location.id).toBe("joryeong");
});
