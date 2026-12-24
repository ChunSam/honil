import { expect, it } from "vitest";
import { theoryPeers } from "../scripts/boundaries/regional-islands";
it("compares only choices from the same dated interval and base", () => {
  const a = {
      file: "476",
      start: 479,
      end: 479,
      choices: ["goguryeo-south-han"],
    },
    b = { ...a, choices: ["goguryeo-south-bay"] };
  expect(
    theoryPeers(a, [
      a,
      b,
      { ...b, file: "480" },
      { ...b, start: 476 },
      { ...b, end: 480 },
    ]),
  ).toEqual([b]);
  expect(() => theoryPeers(a, [a])).toThrow();
});

import { readFileSync } from "node:fs";
import { toPolities } from "../src/data/loader";
import { mergeYear } from "../src/data/merge";
import { displayBorders } from "../src/globe/border-display";
import { shoreFit, isLand } from "../src/globe/shore-fit";
const read = (path: string) =>
  JSON.parse(readFileSync("public/data/" + path, "utf8"));
it.each([
  [479, 476],
  [480, 480],
  [490, 490],
  [500, 500],
])("keeps the northern frontier fixed in %i", (year, file) => {
  const atlas = read("base/coast.json");
  const [a, b] = ["bay", "han"].map((t) =>
    shoreFit(
      displayBorders(
        mergeYear(
          toPolities(read("base/" + file + ".topojson")),
          read("overlay/east-asia.geojson").features,
          year,
          new Set(["goguryeo-south-" + t]),
        ),
      ),
      (x, y) => isLand(atlas, x, y),
    ),
  );
  expect(
    a
      .filter(
        (f, i) => JSON.stringify(f.geometry) !== JSON.stringify(b[i].geometry),
      )
      .map((f) => f.properties.id)
      .sort(),
  ).toEqual(["Q28370", "Q28428"]);
  const remote = (f: (typeof a)[number]) => {
    const g = f.geometry;
    const rings = g.type === "Polygon" ? g.coordinates : g.coordinates.flat();
    return new Set(
      rings
        .flat()
        .filter(
          ([x, y]) => x < 126.34 || x > 127.696 || y < 36.797 || y > 37.771,
        )
        .map((v) => v.join()),
    );
  };
  for (const [i, f] of b.entries()) {
    if (!f.properties.clipOnly) continue;
    expect(remote(f)).toEqual(remote(a[i]));
    expect(
      f.properties.unsupportedSegments?.flat().filter(([, y]) => y > 38),
    ).toEqual([]);
  }
});
