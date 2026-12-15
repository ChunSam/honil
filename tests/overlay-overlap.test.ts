import { existsSync, readFileSync } from "node:fs";
import { geoContains, geoArea } from "d3-geo";
import clipping from "polygon-clipping";
import {
  type BufferGeometry,
  DoubleSide,
  Mesh,
  MeshBasicMaterial,
  Raycaster,
  Vector3,
} from "three";
import { expect, it, vi } from "vitest";
import { toPolities, type PolityFeature } from "../src/data/loader";
import { mergeYear, runtimeOverlays } from "../src/data/merge";
import { createPolityReuse } from "../src/globe/reuse";
import { overlapNotes } from "../src/panel/selection";

const dir = "public/data/";
const read = (file: string) => JSON.parse(readFileSync(dir + file, "utf8"));
function baseAt(year: number) {
  const epoch = read("base/epochs.json").find(
    ({ start, end }: { start: number; end: number }) =>
      start <= year && year <= end,
  );
  return toPolities(read("base/" + epoch.file));
}
const built = it.skipIf(!existsSync(dir + "overlay/east-asia.geojson"));
const recipes = () =>
  runtimeOverlays(read("overlay/east-asia.geojson").features, false);
const coords = (f: PolityFeature) =>
  f.geometry.coordinates as clipping.MultiPolygon | clipping.Polygon;
// Crossing points can differ by one floating-point step on re-intersection.
function negligible(parts: clipping.MultiPolygon) {
  for (const [ring] of parts) {
    const [[x, y]] = ring;
    const twice = ring
      .slice(1)
      .reduce(
        (sum, [a, b], i) =>
          sum + (ring[i][0] - x) * (b - y) - (ring[i][1] - y) * (a - x),
        0,
      );
    expect(Math.abs(twice)).toBeLessThan(1e-10);
  }
}
// Use the same cap triangulation and picking ray as the globe, without WebGL.
async function hit(f: PolityFeature, [x, y]: [number, number]) {
  vi.stubGlobal("window", {});
  try {
    // Only the constructor is needed. The package's clone declaration
    // conflicts with Three's polymorphic return type.
    const { default: Cap } = await vi.importActual<{
      default: new (
        part: number[][][],
        bottom: number,
        top: number,
        closedBottom: boolean,
        closedTop: boolean,
        sides: boolean,
        resolution: number,
      ) => BufferGeometry;
    }>("three-conic-polygon-geometry");
    const origin = new Vector3().setFromSphericalCoords(
      2,
      ((90 - y) * Math.PI) / 180,
      (x * Math.PI) / 180,
    );
    const ray = new Raycaster(
      origin,
      origin.clone().normalize().negate(),
      0,
      1.1,
    );
    const parts =
      f.geometry.type === "Polygon"
        ? [f.geometry.coordinates]
        : f.geometry.coordinates;
    const material = new MeshBasicMaterial({ side: DoubleSide });
    return parts.some((part) => {
      const cap = new Cap(part, 0, 1, false, true, true, 3);
      return ray.intersectObject(new Mesh(cap, material)).length > 0;
    });
  } finally {
    vi.unstubAllGlobals();
  }
}
const daedong = "silla-north-daedong",
  yeseong = "silla-north-yeseong";
for (const [year, theory, id, name, other, x, y] of [
  [676, daedong, "Q9683", "신라", "당나라", 127.1, 35.7],
  [681, yeseong, "Q9683", "신라", "당나라", 127.1, 35.7],
  [983, null, "Q4958", "고려", "요나라", 126, 39.8],
  [993, null, "Q4958", "고려", "요나라", 126, 39.8],
  [996, null, "Q4958", "고려", "요나라", 125.08, 39.67],
  [1009, null, "Q4958", "고려", "요나라", 125.08, 39.67],
] as const) {
  built(
    `keeps coverage and only the overlay click target in ${year} ${theory}`,
    async () => {
      const base = baseAt(year),
        rows = mergeYear(base, recipes(), year, theory);
      const before = base.find((f) => f.properties.id === id)!;
      const after = rows.find((f) => f.properties.id === id)!;
      const overlay = rows.find((f) => f.properties.name === name)!;
      const point: [number, number] = [x, y];
      expect(geoContains(before.geometry, point)).toBe(true);
      expect(
        rows
          .filter((f) => geoContains(f.geometry, point))
          .map((f) => f.properties.name),
      ).toEqual([name]);
      expect(await hit(before, point)).toBe(true);
      expect(await hit(after, point)).toBe(false);
      expect(await hit(overlay, point)).toBe(true);
      expect(geoArea(after.geometry)).toBeLessThan(geoArea(before.geometry));
      negligible(clipping.intersection(coords(after), coords(overlay)));
      negligible(
        clipping.xor(
          clipping.union(coords(before), coords(overlay)),
          clipping.union(coords(after), coords(overlay)),
        ),
      );
      const names = read("names/ko.json");
      expect(overlapNotes(overlay.properties, names)).toEqual([
        `기본 지도(Cliopatria)에서는 이 지역 일부를 ${other}로 그려요.`,
      ]);
      expect(overlapNotes(after.properties, names)).toEqual([
        `이 지도는 겹치는 부분을 혼일이 따로 그린 경계(${name})로 보여 줘요.`,
      ]);
    },
  );
}
built(
  "refreshes Tang meshes on theory changes and leaves unaffected years alone",
  () => {
    const reuse = createPolityReuse();
    const run = (year: number, theory: string) => {
      const base = baseAt(year);
      const tang = (rows: PolityFeature[]) =>
        rows.find((f) => f.properties.id === "Q9683")!;
      const result = tang(reuse(mergeYear(base, recipes(), year, theory)));
      if (year === 675 || year === 682)
        expect(result.geometry).toEqual(tang(base).geometry);
      return geoArea(result.geometry);
    };
    run(675, daedong);
    expect(run(678, daedong)).toBeLessThan(run(678, yeseong));
    run(682, yeseong);
  },
);
