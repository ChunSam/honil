import { readFileSync } from "node:fs";
import type { Feature, Polygon } from "geojson";
import { expect, test } from "vitest";
import { seaLabels } from "../scripts/build-seas";

function data(file: string) {
  return JSON.parse(
    readFileSync(new URL("../data-src/" + file, import.meta.url), "utf8"),
  );
}

const sea: Feature<Polygon> = {
  type: "Feature",
  properties: { name: "Sea of Japan", ne_id: 42 },
  geometry: {
    type: "Polygon",
    coordinates: [
      [
        [10, 30],
        [10, 34],
        [14, 34],
        [14, 30],
        [10, 30],
      ],
    ],
  },
};

test("emits only curated Korean names and reads longitude first", async () => {
  const curated = data("seas-ko.json");
  expect(
    new Set(Object.values<{ ko: string }>(curated).map((x) => x.ko)).size,
  ).toBe(22);
  const entry = curated["Sea of Japan"];
  expect(entry.ko).toBe("동해");
  const labels = await seaLabels(
    [sea, { ...sea, properties: { name: "Other" } }],
    { "Sea of Japan": entry },
  );
  expect(labels).toEqual([
    { key: "42", ko: "동해", lat: 32, lng: 12, rank: entry.rank },
  ]);
});

test("fails on any unmatched name or English display text", async () => {
  const entry = { ko: "동해", rank: 2 };
  await expect(
    seaLabels([sea], { "Sea of Japan": entry, Missing: entry }),
  ).rejects.toThrow("Missing");
  await expect(
    seaLabels([sea], { "Sea of Japan": { ...entry, ko: "English" } }),
  ).rejects.toThrow();
});

test("chooses an interior point even when the centroid is in a hole", async () => {
  const hole = [
    [11, 31],
    [13, 31],
    [13, 33],
    [11, 33],
    [11, 31],
  ];
  const polygon = {
    ...sea,
    geometry: {
      ...sea.geometry,
      coordinates: [...sea.geometry.coordinates, hole],
    },
  };
  const [{ lat, lng }] = await seaLabels([polygon], {
    "Sea of Japan": { ko: "동해", rank: 2 },
  });
  expect(Math.max(Math.abs(lat - 32), Math.abs(lng - 12))).toBeGreaterThan(1);
  expect(Math.max(Math.abs(lat - 32), Math.abs(lng - 12))).toBeLessThan(2);
});

test("places have a Wikidata item, P625 coordinates and source URL", () => {
  const places = data("places-ko.json");
  expect(places).toContainEqual(
    expect.objectContaining({
      ko: "독도",
      country_ko: "대한민국",
      wikidata: "Q20317",
    }),
  );
  for (const place of places) {
    expect(place.wikidata).toMatch(/^Q[1-9]\d*$/);
    expect(place.source).toBe(
      "https://www.wikidata.org/wiki/" + place.wikidata + "#P625",
    );
    expect(Math.abs(place.lat)).toBeLessThanOrEqual(90);
    expect(Math.abs(place.lng)).toBeLessThanOrEqual(180);
    expect(place.lat).toBeTypeOf("number");
    expect(place.lng).toBeTypeOf("number");
  }
});
