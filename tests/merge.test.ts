import { expect, it } from "vitest";
import fixture from "./fixtures/overlay.json";
import type { PolityFeature } from "../src/data/loader";
import {
  mergeYear,
  runtimeOverlays,
  type OverlayFeature,
} from "../src/data/merge";
import { selectionInEpoch } from "../src/panel/selection";
import { displayName } from "../src/data/names";
import { createPolityReuse } from "../src/globe/reuse";

const geometry = { type: "Polygon" as const, coordinates: [] };
const overlay: OverlayFeature = {
  type: "Feature",
  geometry,
  properties: fixture.properties,
};
const q = fixture.properties.wikidata;
function row(id: string, wikidata = id): PolityFeature {
  return {
    type: "Feature",
    geometry,
    properties: {
      id,
      wikidata,
      name: "Base",
      from: -2,
      to: 4,
      polityFrom: -6,
      polityTo: 10,
      wikipedia: "",
    },
  };
}
it.each([-1, 1, 2, 3])(
  "replaces by either field only during inclusive years (%i)",
  (year) => {
    const result = mergeYear(
      [row("slug", q), row(q, "")],
      [overlay],
      year,
      null,
    );
    expect(result.map((f) => f.properties.source)).toEqual(
      year === 1 || year === 2 ? ["overlay"] : ["cliopatria", "cliopatria"],
    );
  },
);
it("keeps input order and distinct meshes when two overlays replace one polity", () => {
  const other = {
    ...overlay,
    properties: { ...overlay.properties, id: "another" },
  };
  const result = mergeYear(
    [row("z"), row(q), row("a")],
    [overlay, other],
    1,
    null,
  );
  expect(result.map(({ properties: p }) => p.overlayId ?? p.id)).toEqual([
    "z",
    "a",
    "fictional",
    "another",
  ]);
  expect(result[0].properties.reviewed).toBe(true);
  const reuse = createPolityReuse();
  reuse([result[2]]);
  expect(reuse([result[3]])[0]).toBe(result[3]);
});
it("shares identity, Korean lookup and lifespan with a replaced row", () => {
  const base = row(q);
  const [merged] = mergeYear([base], [overlay], 1, null);
  const p = merged.properties;
  expect(p).toMatchObject({
    id: q,
    wikidata: q,
    from: 1,
    to: 2,
    polityFrom: -6,
    polityTo: 10,
    reviewed: false,
  });
  expect(displayName(p.id, p.name, { [q]: "가" })).toBe("가");
  expect(selectionInEpoch(base.properties, [p])?.row).toBe(p);
  expect(selectionInEpoch(p, [base.properties])?.row).toBe(base.properties);
});
it("uses the built span across base gaps, otherwise the recipe range", () => {
  const properties = { ...overlay.properties, polityFrom: -8, polityTo: 9 };
  expect(
    mergeYear([], [{ ...overlay, properties }], 1, null)[0].properties,
  ).toMatchObject({ polityFrom: -8, polityTo: 9 });
  expect(mergeYear([], [overlay], 1, null)[0].properties).toMatchObject({
    polityFrom: 1,
    polityTo: 2,
  });
});
it("keeps neutral overlays, filters theories before hiding and falls back to recipe identity", () => {
  const alt = {
    ...overlay,
    properties: { ...overlay.properties, theory: "alt" },
  };
  const neutral = {
    ...overlay,
    properties: {
      ...overlay.properties,
      id: "local",
      wikidata: undefined,
      replaces: [],
    },
  };
  const merge = (theory: string | null) =>
    mergeYear([row(q)], [alt, neutral], 1, theory).map((f) => f.properties);
  expect(merge(null)[0].source).toBe("cliopatria");
  expect(merge("other")).toEqual(merge(null));
  expect(merge("alt")[0].source).toBe("overlay");
  expect(merge(null)[1]).toMatchObject({
    id: "local",
    name: "가상국",
    wikidata: "",
    polityFrom: 1,
    polityTo: 2,
  });
});
it("excludes unreviewed features before production replacement", () => {
  expect(runtimeOverlays([overlay], false)).toEqual([]);
  expect(runtimeOverlays([overlay], true)).toEqual([overlay]);
});

it("winds the globe cap around the small area without changing the recipe ring", () => {
  const ring = [
    [0, 0],
    [2, 0],
    [2, 2],
    [0, 0],
  ];
  const shape = { ...overlay, geometry: { ...geometry, coordinates: [ring] } };
  const [feature] = mergeYear([], [shape], 1, null);
  expect(feature.geometry.coordinates[0]).toEqual([
    [0, 0],
    [2, 2],
    [2, 0],
    [0, 0],
  ]);
  expect(ring[1]).toEqual([2, 0]);
});
it("keeps cached base objects on the empty overlay path", () => {
  const cached = mergeYear([row(q)], [], 1, null);
  expect(mergeYear(cached, [], 2, null)).toBe(cached);
});
