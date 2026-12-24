import { expect, it } from "vitest";
import {
  fitPeninsula,
  coastAdditions,
  peninsulaRule,
  peninsulaRules,
} from "../src/data/peninsula";
import { toPolities } from "../src/data/loader";
import { readFileSync } from "node:fs";
import type { Polygon } from "polygon-clipping";
const box = (x: number, y: number, w: number, h: number): Polygon => [
  [
    [x, y],
    [x, y + h],
    [x + w, y + h],
    [x + w, y],
    [x, y],
  ],
];
it("keeps whole connected gaps on hold at a cut or competing land", () => {
  const mask = box(0, 0, 10, 10);
  const mainland: Polygon = [
    [
      [0, 0],
      [0, 8],
      [5, 8],
      [5, 10],
      [10, 10],
      [10, 2],
      [8, 2],
      [8, 0],
      [0, 0],
    ],
  ];
  expect(coastAdditions(mask, mainland, [], 10)).toHaveLength(1);
  expect(
    coastAdditions(mask, mainland, [box(9, 0, 0.5, 0.5)], 10),
  ).toHaveLength(0);
  expect(coastAdditions(mask, mainland, [box(12, 2, 2, 2)], 10)).toHaveLength(
    1,
  );
});
it.each([1, 394, 395, 407, 410, 455, 458, 469, 476])(
  "pins the imperial mainland to source rows for %i",
  (year) => {
    const rows = toPolities(
      JSON.parse(
        readFileSync("public/data/base/" + year + ".topojson", "utf8"),
      ),
    );
    const owners = rows.flatMap((f) =>
      peninsulaRule(f.properties, true) ? [f.properties.id] : [],
    );
    expect(owners).toEqual(
      year === 476 ? [] : [year < 395 ? "Q2277" : "Q42834"],
    );
    for (const f of rows) {
      const rule = peninsulaRule(f.properties, true);
      expect(peninsulaRule(f.properties, false)).toEqual(
        rule?.reviewed ? rule : undefined,
      );
    }
  },
);
it("rejects coastal gaps that reach the artificial eastern mask edge", () => {
  const m = box(0, 0, 10, 10);
  expect(coastAdditions(m, box(0, 5, 10, 5), [], 10, 10)).toEqual([]);
  expect(coastAdditions(m, box(0, 5, 10, 5), [], 10, 11)).toHaveLength(1);
});
it("limits Anatolian fitting to whole single-claim rows away from conflicts", () => {
  for (const [y, expected] of [
    [510, true],
    [602, false],
    [617, false],
    [630, true],
    [674, false],
    [718, false],
    [724, true],
    [990, true],
  ] as const) {
    const rows = toPolities(
      JSON.parse(readFileSync("public/data/base/" + y + ".topojson", "utf8")),
    );
    expect(
      rows
        .filter((f) =>
          peninsulaRules(f.properties, true).some(
            (r) => "east" in r && !("west" in r),
          ),
        )
        .map((f) => f.properties.id),
    ).toEqual(expected ? ["Q12544"] : []);
  }
});
import { shoreFit, isLand } from "../src/globe/shore-fit";
import { displayBorders } from "../src/globe/border-display";
import clip from "polygon-clipping";
it("preserves the connected pilot mainland in 538 while filling the remaining shore", () => {
  const get = (s: string) =>
    JSON.parse(readFileSync("public/data/base/" + s, "utf8"));
  const rows = displayBorders(toPolities(get("536.topojson")));
  const atlas = get("coast.json");
  const shape = (mode: "current" | "baseline") => {
    const g = shoreFit(rows, (x, y) => isLand(atlas, x, y), true, mode).find(
      (f) => f.properties.id === "Q12544",
    )!.geometry;
    return (
      g.type === "Polygon" ? [g.coordinates] : g.coordinates
    ) as Polygon[];
  };
  const a = shape("baseline"),
    b = shape("current");
  expect(b.length).toBe(a.length);
  const j = a.findIndex((p, i) => JSON.stringify(p) !== JSON.stringify(b[i]));
  expect(j).toBeGreaterThanOrEqual(0);
  expect(clip.difference(b[j], a[j]).length).toBeGreaterThan(0);
});
it("limits western Anatolia to complete uncontested source rows", () => {
  for (const [year, owner] of [
    [1000, "Q12544"],
    [1056, "Q12544"],
    [1066, null],
    [1475, "Q12560"],
    [1492, null],
  ] as const) {
    const rows = toPolities(
      JSON.parse(
        readFileSync("public/data/base/" + year + ".topojson", "utf8"),
      ),
    );
    expect(
      rows
        .filter((f) =>
          peninsulaRules(f.properties, true).some((r) =>
            r.id.startsWith("anatolia-"),
          ),
        )
        .map((f) => f.properties.id),
    ).toEqual(owner ? [owner] : []);
  }
});
it("keeps any shore gap reaching the Hospitaller stronghold at Bodrum pending", () => {
  const get = (f: string) =>
    JSON.parse(readFileSync("public/data/base/" + f, "utf8"));
  const atlas = get("coast.json");
  const rows = shoreFit(
    displayBorders(toPolities(get("1475.topojson"))),
    (x, y) => isLand(atlas, x, y),
    false,
    "baseline",
  );
  const part = (rows: ReturnType<typeof toPolities>) =>
    rows.find((f) => f.properties.id === "Q12560")!.geometry
      .coordinates[5] as Polygon;
  const delta = clip.difference(part(fitPeninsula(rows, true)), part(rows));
  expect(
    clip.intersection(delta, [
      [
        [27.39, 37],
        [27.47, 37],
        [27.47, 37.06],
        [27.39, 37.06],
        [27.39, 37],
      ],
    ]),
  ).toHaveLength(0);
});
