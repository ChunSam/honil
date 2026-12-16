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
