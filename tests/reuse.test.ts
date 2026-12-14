import { expect, it } from "vitest";
import type { PolityFeature } from "../src/data/loader";
import { createPolityReuse } from "../src/globe/reuse";

function polity(): PolityFeature {
  return {
    type: "Feature",
    properties: {
      id: "a",
      name: "A",
      from: 1,
      to: 3,
      polityFrom: 1,
      polityTo: 3,
      wikidata: "",
      wikipedia: "",
    },
    geometry: { type: "Polygon", coordinates: [] },
  };
}

it("reuses a source row across calls without reading geometry", () => {
  const reuse = createPolityReuse();
  const original = polity();
  reuse([original]);
  Object.assign(original, { __id: "globe" });
  const copy = polity();
  Object.defineProperty(copy, "geometry", {
    get() {
      throw new Error("Reuse should only read row identity");
    },
  });
  expect(reuse([copy])[0]).toBe(original);
});

it.each([{ id: "b" }, { name: "B" }, { from: 2 }, { to: 4 }])(
  "keeps the new object when row identity changes by %o",
  (change) => {
    const reuse = createPolityReuse();
    reuse([polity()]);
    const changed = polity();
    Object.assign(changed.properties, change);
    expect(reuse([changed])[0]).toBe(changed);
  },
);

it("uses each previous object at most once for duplicate keys", () => {
  const reuse = createPolityReuse();
  const original = polity();
  reuse([original]);
  const result = reuse([polity(), original]);
  expect(result[0]).toBe(original);
  expect(result[1]).not.toBe(original);
  const next = reuse([polity(), polity()]);
  expect(next[0]).toBe(result[0]);
  expect(next[1]).toBe(result[1]);
});
