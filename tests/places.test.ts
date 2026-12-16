import { expect, it } from "vitest";
import { checkPlaces } from "../scripts/build-geography";
import places from "../data-src/cities.json";
it("requires unique, located, attributed modern references", () => {
  expect(() => checkPlaces(places)).not.toThrow();
  for (const changes of [
    { lat: -91 },
    { lng: NaN },
    { source: "" },
    { note: "" },
    { rank: 0 },
    { id: places[1].id },
  ])
    expect(() =>
      checkPlaces([{ ...places[0], ...changes }, places[1]]),
    ).toThrow();
});
