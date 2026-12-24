import { shoreFit, isLand } from "../src/globe/shore-fit";
import { displayBorders } from "../src/globe/border-display";
import { capGeometry } from "../src/globe/surface";
import { expect, it, vi } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import clipping from "polygon-clipping";
import { toPolities } from "../src/data/loader";
import { mergeYear, runtimeOverlays } from "../src/data/merge";
import { restoreArc } from "../scripts/shared-borders";
it("reinstates only missing source vertices and preserves delta endpoints in either direction", () => {
  const edge = new Map([
    [
      "1,2:5,4",
      [
        [2, 3],
        [3, 3],
      ],
    ],
  ]);
  expect(
    restoreArc(
      [
        [1, 2],
        [4, 2],
        [1, 2],
      ],
      edge,
    ),
  ).toEqual([
    [1, 2],
    [1, 1],
    [1, 0],
    [2, 1],
    [1, 2],
  ]);
  expect(
    restoreArc(
      [
        [5, 4],
        [-4, -2],
      ],
      edge,
    ),
  ).toEqual([
    [5, 4],
    [-2, -1],
    [-1, 0],
    [-1, -1],
  ]);
  const untouched = [
    [1, 2],
    [3, 1],
  ];
  expect(restoreArc(untouched, edge)).toBe(untouched);
});
const read = (name: string) =>
  JSON.parse(readFileSync("public/data/" + name, "utf8"));
it.skipIf(!existsSync("public/data/overlay/east-asia.geojson"))(
  "keeps neighboring states disjoint before, during and after the 538 junction",
  () => {
    const overlays = runtimeOverlays(
      read("overlay/east-asia.geojson").features,
      false,
    );
    const epochs = read("base/epochs.json");
    for (const year of [
      -91, 43, 347, 377, 378, 392, 395, 400, 475, 476, 513, 533, 534, 538, 554,
      555, 566, 567, 892, 911, 1953, 2024,
    ]) {
      const epoch = epochs.find(
        (e: { start: number; end: number }) => e.start <= year && year <= e.end,
      );
      const rows = mergeYear(
        toPolities(read("base/" + epoch.file)),
        overlays,
        year,
        new Set(),
      ).filter((f) =>
        [
          "Mahan confederacy",
          "Byeonhan confederacy",
          "Jinhan",
          "Baekje",
          "Silla",
          "Kaya confederacy",
          "Unified Silla",
          "Hubaekje",
          "Democratic People's Republic of Korea",
          "Republic of Korea",
        ].includes(f.properties.name),
      );
      expect(rows.length, String(year)).toBeGreaterThanOrEqual(2);
      for (const [i, a] of rows.entries())
        for (const b of rows.slice(i + 1))
          expect(
            clipping.intersection(
              a.geometry.coordinates as clipping.Polygon,
              b.geometry.coordinates as clipping.Polygon,
            ),
            String(year),
          ).toEqual([]);
    }
  },
);

it.skipIf(!existsSync("public/data/base/536.topojson"))(
  "keeps the three-way junction on the perimeter of rendered caps",
  async () => {
    vi.stubGlobal("window", {});
    // The library declares clone() incompatibly with current Three.js.
    const moduleName = "three-conic-polygon-geometry";
    const { default: ConicPolygonGeometry } = await import(moduleName).finally(
      () => vi.unstubAllGlobals(),
    );
    function meshEdges(poly: number[][][]) {
      const mesh = new ConicPolygonGeometry(
        poly,
        0,
        100,
        false,
        true,
        false,
        1,
      );
      const indices = mesh.index!.array;
      const edges = new Set<string>();
      const key = (a: number, b: number) => [a, b].sort().join();
      for (let i = 0; i < indices.length; i++) {
        const edge = key(indices[i], indices[i % 3 === 2 ? i - 2 : i + 1]);
        if (!edges.delete(edge)) edges.add(edge);
      }
      mesh.dispose();
      // The vertex buffer starts with the contour, including any samples
      // added by the renderer. Match edges in geographic coordinates.
      const pos = mesh.getAttribute("position");
      const coords = poly.flat();
      const point = (i: number) => {
        const raw = [
          Math.atan2(pos.getX(i), pos.getZ(i)),
          Math.asin(pos.getY(i) / 100),
        ].map((v) => (v * 180) / Math.PI);
        // Match Float32 positions before decimal rounding at a half-step.
        const match = coords.find(
          ([x, y]) =>
            Math.abs(x - raw[0]) < 1e-5 && Math.abs(y - raw[1]) < 1e-5,
        );
        return (match ?? raw).map((v) => v.toFixed(4)).join();
      };
      const perimeter = new Set(
        [...edges].map((edge) => {
          const [a, b] = edge.split(",").map(Number);
          return [point(a), point(b)].sort().join("|");
        }),
      );
      return perimeter;
    }
    for (const file of [347, 395, 536, 555]) {
      const features = toPolities(read("base/" + file + ".topojson"));
      for (const name of [
        "Baekje",
        file === 347 ? "Jinhan" : "Silla",
        "Kaya confederacy",
      ]) {
        const g = capGeometry(
          features.find((f) => f.properties.name === name)!.geometry,
        );
        const ring =
          g.type === "Polygon"
            ? g.coordinates[0]
            : g.coordinates
                .flat()
                .find((r) =>
                  r.some(
                    ([x, y]) =>
                      Math.abs(x - 127.93) < 0.05 && Math.abs(y - 35.9) < 0.05,
                  ),
                )!;
        const perimeter = meshEdges([ring]);
        const expected = ring.slice(1).flatMap((p, i) => {
          if (
            Math.abs(p[0] - 128.25) > 0.41 ||
            Math.abs(p[1] - 35.9) > 0.34 ||
            Math.abs(ring[i][0] - 128.25) > 0.41 ||
            Math.abs(ring[i][1] - 35.9) > 0.34
          )
            return [];
          return [
            [p, ring[i]]
              .map((q) => q.map((v) => v.toFixed(4)).join())
              .sort()
              .join("|"),
          ];
        });
        expect(expected.length, name).toBeGreaterThan(0);
        expect
          .soft(
            expected.filter((edge) => !perimeter.has(edge)),
            file + " " + name,
          )
          .toEqual([]);
      }
    }
    for (const [file, name, lon, lat] of [
      [1815, "Tokugawa Shogunate", 133.63, 34.53],
      [1815, "German Confederation", 9.6, 51.8],
      [1748, "Holy Roman Empire Minor States", 9.8, 48.5],
    ] as const) {
      const data = toPolities(read("base/" + file + ".topojson"));
      const atlas = read("base/coast.json");
      const rows = shoreFit(
        displayBorders(mergeYear(data, [], file, new Set())),
        (x, y) => isLand(atlas, x, y),
      );
      const shape = capGeometry(
        rows.find((f) => f.properties.name === name)!.geometry,
      );
      const poly = (
        shape.type === "Polygon" ? [shape.coordinates] : shape.coordinates
      ).find(
        (poly) =>
          (name === "Tokugawa Shogunate" || poly.length > 1) &&
          poly
            .flat()
            .some(
              ([x, y]) => Math.abs(x - lon) < 0.4 && Math.abs(y - lat) < 0.4,
            ),
      )!;
      const perimeter = meshEdges(poly);
      if (name === "Tokugawa Shogunate") {
        // Negative control for the pre-refinement gap in the Seto Inland Sea.
        const raw = data.find((f) => f.properties.name === name)!.geometry;
        const source = (
          raw.type === "Polygon" ? [raw.coordinates] : raw.coordinates
        ).find((part) =>
          part
            .flat()
            .some(
              ([x, y]) =>
                Math.abs(x - 133.6312) < 0.001 && Math.abs(y - 34.2933) < 0.001,
            ),
        )!;
        const bridge = "133.6312,34.2933|133.8558,34.5200";
        expect(meshEdges(source).has(bridge)).toBe(true);
        expect(perimeter.has(bridge)).toBe(false);
      }
      const expected = poly.flatMap((r) =>
        r.slice(1).flatMap((p, i) => {
          const ends = [p, r[i]];
          if (
            ends.some(
              ([x, y]) => Math.abs(x - lon) > 0.45 || Math.abs(y - lat) > 0.4,
            )
          )
            return [];
          return [
            ends
              .map((q) => q.map((v) => v.toFixed(4)).join())
              .sort()
              .join("|"),
          ];
        }),
      );
      expect(expected.length).toBeGreaterThan(0);
      expect
        .soft(
          expected.filter((edge) => !perimeter.has(edge)),
          name,
        )
        .toEqual([]);
    }
  },
);
