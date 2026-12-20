import { expect, it } from "vitest";
import jpeg from "jpeg-js";
import { readFileSync, existsSync } from "node:fs";
import { strips } from "../scripts/boundaries/baseline";
import { probeScreen } from "../scripts/boundaries/screen";
import { isLand } from "../src/globe/shore-fit";
import type { CoastAtlas } from "../src/globe/world-coast";

const crop = (name: string) =>
  jpeg.decode(readFileSync("docs/review/boundaries/" + name + ".jpg"));
it("distinguishes the failing archived views from the trial including the six drafts", () => {
  for (const [key, after] of [
    ["france", "france-pilot"],
    ["italy", "italy-draft"],
    ["brazil", "brazil-pilot"],
  ]) {
    expect(strips(crop(key + "-before"))).toBeGreaterThan(50);
    expect(strips(crop(after))).toBeLessThanOrEqual(50);
  }
  expect(strips(crop("italy-pilot"))).toBeGreaterThan(50);
  expect(
    crop("northeast-pilot").data.equals(crop("northeast-before").data),
  ).toBe(true);
});

// Observed panel titles are from manual browser clicks, never computed from
// the expected ownership. Coordinates below include the 70px header offset.
const recorded: [string, number, number, string | null, string | null][] =
  JSON.parse(
    readFileSync("docs/review/boundaries/approved-picks.json", "utf8"),
  );
const sites: [
  string,
  number,
  number,
  number,
  [number, number, string | null, number[]][],
  (string | null)[],
][] = [
  [
    "france-pilot",
    42.761657,
    5.71575,
    0.169872,
    [
      [223, 421, "부르봉 왕정복고", [215, 176, 167]],
      [391, 303, "부르봉 왕정복고", [215, 176, 167]],
      [462, 302, "피에몬테-사르데냐", [145, 198, 166]],
      [365, 441, null, [46, 78, 112]],
    ],
    ["부르봉 왕정복고", "부르봉 왕정복고", "피에몬테-사르데냐", null],
  ],
  [
    "italy-draft",
    39.533853,
    15.952162,
    0.169872,
    [
      [315, 631, "양시칠리아 왕국", [132, 165, 215]],
      [331, 610, "양시칠리아 왕국", [132, 165, 215]],
      [351, 609, "양시칠리아 왕국", [132, 165, 215]],
      [340, 610, null, [46, 78, 112]],
    ],
    ["양시칠리아 왕국", "양시칠리아 왕국", "양시칠리아 왕국", null],
  ],
  [
    "dalmatia-draft",
    43.21,
    16.63,
    0.08,
    [
      [323, 443],
      [371, 454],
      [370, 486],
      [299, 505],
      [390, 530],
      [405, 562],
      [430, 501],
    ].map(([u, v], i) =>
      i === 6
        ? [u, v, null, [46, 78, 112]]
        : [u, v, "오스트리아 제국", [230, 185, 166]],
    ),
    [
      "오스트리아 제국",
      "오스트리아 제국",
      "오스트리아 제국",
      "오스트리아 제국",
      "오스트리아 제국",
      "오스트리아 제국",
      null,
    ],
  ],
];
it.skipIf(!existsSync("public/data/base/coast.json"))(
  "compares observed picks and swatches against the detailed mask",
  () => {
    const read = (p: string) =>
      JSON.parse(readFileSync("public/data/base/coast" + p + ".json", "utf8"));
    const atlas: CoastAtlas = read("");
    for (const id of atlas.detail)
      if ([451, 452, 453, 486, 487, 488, 489, 490, 450].includes(id))
        atlas.overview[id] = read("/" + id);
    const land = (x: number, y: number) => isLand(atlas, x, y);
    for (const [key, lat, lng, altitude, points, picks] of sites) {
      const camera = {
        width: 738,
        height: 814,
        lat,
        lng,
        altitude,
        fov: 50,
        zoom: 1,
        offsetX: 0,
        offsetY: 1,
      };
      const probes = points.map(([u, v, owner, rgb], i) => {
        const rad = Math.PI / 180,
          f = 407 / Math.tan(25 * rad),
          a = (u + 0.5 - 369) / f,
          b = (476 - v - 0.5) / f,
          d = 1 + altitude,
          k = 1 + a * a + b * b;
        const t = (d - Math.sqrt(d * d - k * (d * d - 1))) / k,
          z = d - t;
        const x =
            lng +
            Math.atan2(
              t * a,
              z * Math.cos(lat * rad) - t * b * Math.sin(lat * rad),
            ) /
              rad,
          y =
            Math.asin(t * b * Math.cos(lat * rad) + z * Math.sin(lat * rad)) /
            rad;
        expect(land(x, y), key + " " + i).toBe(owner !== null);
        return { x, y, owner, rgb, picked: picks[i] };
      });
      expect(probeScreen(crop(key), camera, probes, land), key).toEqual([]);
      const image = crop(key.split("-")[0] + "-approved");
      // Use the distant mainland as the reference for this build's Austria
      // fill. Keep the fixed palette check on the reference itself.
      const swatch = (250 * image.width + 275) * 4;
      const mainland = Array.from(image.data.slice(swatch, swatch + 3));
      if (key.startsWith("dalmatia")) {
        for (const [j, c] of [230, 185, 166].entries())
          expect(Math.abs(c - mainland[j])).toBeLessThanOrEqual(18);
      }
      const approved = probes.map((p, i) => {
        const [u, v] = points[i];
        const rows = recorded.filter(([url, x, y]) => {
          const params = new URL(url).searchParams;
          return (
            params.get("year") === "1818" &&
            params.get("camera")?.split(",").map(Number).join() ===
              [lat, lng, altitude].join() &&
            x === u &&
            y === v
          );
        });
        expect(rows).toHaveLength(1);
        const [, , , picked, source] = rows[0];
        const island = ["Šolta", "Brač", "Hvar", "Vis", "Korčula", "Lastovo"][
          i
        ];
        expect(source).toBe(
          !p.owner
            ? null
            : key.startsWith("dalmatia")
              ? "Hrvatska enciklopedija · " + island
              : "Cliopatria",
        );
        return {
          ...p,
          picked,
          rgb: key.startsWith("dalmatia") && p.owner ? mainland : p.rgb,
        };
      });
      expect(probeScreen(image, camera, approved, land), key).toEqual([]);
      if (!key.startsWith("dalmatia"))
        expect(strips(image)).toBeLessThanOrEqual(50);
      expect(
        probeScreen(crop(key.split("-")[0] + "-before"), camera, probes, land),
      ).toContain(0);
    }
  },
);

it.skipIf(!existsSync("public/data/base/coast/487.json"))(
  "keeps the unassigned island between Hvar and Korčula separate from water and the six island drafts",
  () => {
    const atlas: CoastAtlas = JSON.parse(
      readFileSync("public/data/base/coast.json", "utf8"),
    );
    atlas.overview[487] = JSON.parse(
      readFileSync("public/data/base/coast/487.json", "utf8"),
    );
    // Recorded no-selection click at (374,499) on a narrow neutral island.
    const x = 16.669550518847853,
      y = 43.086576954473955;
    const land = (x: number, y: number) => isLand(atlas, x, y);
    expect(land(x, y)).toBe(true);
    const camera = {
      width: 738,
      height: 814,
      lat: 43.21,
      lng: 16.63,
      altitude: 0.08,
      fov: 50,
      zoom: 1,
      offsetX: 0,
      offsetY: 1,
    };
    const trial = crop("dalmatia-draft");
    const observation = {
      x,
      y,
      owner: null,
      picked: null,
      rgb: [141, 155, 154],
    };
    expect(probeScreen(trial, camera, [observation], land)).toEqual([]);
    expect(
      recorded
        .filter(([, u, v]) => u === 374 && v === 499)
        .map((row) => row.slice(3)),
    ).toEqual([[null, null]]);
    expect(
      probeScreen(crop("dalmatia-approved"), camera, [observation], land),
    ).toEqual([]);
    expect(
      probeScreen(
        trial,
        camera,
        [{ ...observation, picked: "오스트리아 제국" }],
        land,
      ),
    ).toEqual([0]);
  },
);
import { newOverlap } from "../scripts/boundaries/overlap";
import type { MultiPolygon } from "polygon-clipping";
it("detects equal-area shifts of an intersection", () => {
  const box = (x: number): MultiPolygon => [
    [
      [
        [x, 0],
        [x + 1, 0],
        [x + 1, 1],
        [x, 1],
        [x, 0],
      ],
    ],
  ];
  expect(newOverlap(box(0), box(0))).toBe(0);
  expect(newOverlap(box(0), box(0.5))).toBeGreaterThan(6000);
});
