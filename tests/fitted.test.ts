import { expect, test } from "vitest";
import {
  applyFit,
  encodeFit,
  shoreList,
  signature,
  type Shape,
} from "../src/data/fitted.ts";

// Store and restore, through JSON as the files do.
function roundTrip(source: Shape, target: Shape) {
  const list = shoreList();
  const stored = encodeFit(source, target, list);
  return applyFit(
    source,
    JSON.parse(JSON.stringify(stored)),
    JSON.parse(JSON.stringify(list.shores)),
  );
}
const square = (x: number, y: number, size = 1) => [
  [x, y],
  [x + size, y],
  [x + size, y + size],
  [x, y + size],
  [x, y],
];
const multi = (...parts: number[][][][]): Shape => ({
  type: "MultiPolygon",
  coordinates: parts,
});

test("keeps an unchanged outline as the same object", () => {
  const source = multi([square(0, 0)], [square(5, 5)]);
  expect(encodeFit(source, source, shoreList())).toBe(0);
  expect(roundTrip(source, source)).toBe(source);
});

test("restores moved shores, extra parts and removed parts", () => {
  const a = square(0, 0),
    b = square(5, 5),
    hole = square(0.2, 0.2, 0.1);
  const source = multi([a, hole], [b], [square(20, 20)]);
  const moved = [a[0], a[1], [1.1234567, 0.25], [1.2, 0.5], a[2], a[3], a[0]];
  const target = multi([moved, hole], [b], [square(-170.5, -40)]);
  const back = roundTrip(source, target);
  expect(back.type).toBe("MultiPolygon");
  const [flat, want] = [back, target].map((s) =>
    (s.coordinates as number[][][][]).flat(3),
  );
  expect(flat).toHaveLength(want.length);
  flat.forEach((v, i) => expect(Math.abs(v - want[i])).toBeLessThan(6e-7));
  // Points of the source come back exactly, and untouched parts are shared.
  expect((back.coordinates as number[][][][])[0][0][0]).toBe(a[0]);
  expect((back.coordinates as number[][][][])[1]).toBe(source.coordinates[1]);
});

test("restores a joined, reversed outline and a change of type", () => {
  const a = square(0, 0);
  const source = multi([a], [square(1, 0)]);
  const target: Shape = { type: "Polygon", coordinates: [[...a].reverse()] };
  expect(roundTrip(source, target)).toEqual(target);
  const single: Shape = { type: "Polygon", coordinates: [a] };
  const more = multi([a], [square(3, 3)]);
  expect(roundTrip(single, more)).toEqual(more);
});

test("the signature follows every coordinate and the order", () => {
  const a = multi([square(0, 0)]),
    b = multi([square(0, 0, 1.000001)]);
  expect(signature([a, b])).toBe(signature([a, b]));
  expect(signature([a, b])).not.toBe(signature([b, a]));
  expect(signature([a])).not.toBe(signature([b]));
});

test("keeps a shore that two outlines share only once", () => {
  const source = multi([square(0, 0)]),
    list = shoreList();
  const target = (size: number) =>
    multi([
      [
        ...square(0, 0).slice(0, 2),
        [1.1, 0.3],
        [1.2, 0.6],
        ...square(0, 0, size).slice(2),
      ],
    ]);
  encodeFit(source, target(1), list);
  encodeFit(multi([square(0, 0), square(3, 3)]), target(1), list);
  expect(list.shores).toEqual([[1100000, 300000, 100000, 300000]]);
});
