import type { MultiPolygon, Polygon, Position } from "geojson";

// Fitting outlines to the coast is the slow part of a year change. The result
// is made offline and stored as the difference from the outlines before the
// fit: points of the source by number, and new points in millionths of a degree.
export type Shape = Polygon | MultiPolygon;
// The same new shore appears in many periods, so each one is kept once in a
// shared list, as a flat list of steps from the point before.
export type Shore = number[];
// A ring lists runs. [first, count] copies points of the source, backwards if
// count is negative. [index, 0] adds a shore from the shared list.
type Ring = [number, number][];
// A part is the number of an unchanged source part, or its rings.
export type StoredShape = 0 | { single?: 1; parts: (number | Ring[])[] };

const unit = 1e6;
const partsOf = (g: Shape) =>
  g.type === "Polygon" ? [g.coordinates] : g.coordinates;

export function shoreList() {
  const shores: Shore[] = [],
    known = new Map<string, number>();
  return {
    shores,
    add(shore: Shore) {
      const key = shore.join();
      let index = known.get(key);
      if (index === undefined) {
        index = shores.push(shore) - 1;
        known.set(key, index);
      }
      return index;
    },
  };
}

// Writes a line as runs over the points of the source.
export function lineEncoder(source: Shape, list: ReturnType<typeof shoreList>) {
  const points = partsOf(source).flat(2);
  const known = new Map<string, number[]>();
  points.forEach((p, i) => {
    const key = p.join();
    const same = known.get(key);
    if (same) same.push(i);
    else known.set(key, [i]);
  });
  const length = (
    line: Position[],
    at: number,
    first: number,
    step: number,
  ) => {
    let n = 0;
    for (; at + n < line.length; n++) {
      const p = points[first + step * n];
      if (p?.[0] !== line[at + n][0] || p[1] !== line[at + n][1]) break;
    }
    return n;
  };
  return (line: Position[]) => {
    const out: Ring = [];
    let shore: Shore = [],
      x = 0,
      y = 0;
    const flush = () => {
      if (shore.length) out.push([list.add(shore), 0]);
      shore = [];
      x = y = 0;
    };
    for (let i = 0; i < line.length;) {
      let first = -1,
        count = 0;
      for (const start of known.get(line[i].join()) ?? [])
        for (const step of [1, -1]) {
          const n = length(line, i, start, step);
          if (n > Math.abs(count)) [first, count] = [start, n * step];
        }
      if (count) {
        flush();
        out.push([first, count]);
        i += Math.abs(count);
        continue;
      }
      const u = Math.round(line[i][0] * unit),
        v = Math.round(line[i][1] * unit);
      shore.push(u - x, v - y);
      [x, y] = [u, v];
      i++;
    }
    flush();
    return out;
  };
}
export function readLine(points: Position[], runs: Ring, shores: Shore[]) {
  const line: Position[] = [];
  for (const [first, count] of runs) {
    for (let i = 0; i < Math.abs(count); i++)
      line.push(points[count > 0 ? first + i : first - i]);
    if (count) continue;
    const shore = shores[first];
    for (let i = 0, x = 0, y = 0; i < shore.length; i += 2) {
      x += shore[i];
      y += shore[i + 1];
      line.push([x / unit, y / unit]);
    }
  }
  return line;
}
export const pointsOf = (g: Shape) => partsOf(g).flat(2);

export function encodeFit(
  source: Shape,
  target: Shape,
  list: ReturnType<typeof shoreList>,
): StoredShape {
  if (source === target) return 0;
  const encode = lineEncoder(source, list);
  const unchanged = new Map(
    partsOf(source).map((p, i) => [JSON.stringify(p), i]),
  );
  const parts = partsOf(target).map(
    (part) => unchanged.get(JSON.stringify(part)) ?? part.map(encode),
  );
  return target.type === "Polygon" ? { single: 1, parts } : { parts };
}

export function applyFit(
  source: Shape,
  stored: StoredShape,
  shores: Shore[],
): Shape {
  if (!stored) return source;
  const from = partsOf(source),
    points = pointsOf(source);
  const coordinates = stored.parts.map((part) =>
    typeof part === "number"
      ? from[part]
      : part.map((runs) => readLine(points, runs, shores)),
  );
  return stored.single
    ? { type: "Polygon", coordinates: coordinates[0] }
    : { type: "MultiPolygon", coordinates };
}

// Tells whether a stored fit was made from exactly these outlines.
export function signature(shapes: Shape[]) {
  const value = new Float64Array(1),
    bits = new Uint32Array(value.buffer);
  let hash = 0x811c9dc5;
  const add = (n: number) => {
    hash = Math.imul(hash ^ n, 0x01000193);
    hash ^= hash >>> 15;
  };
  for (const shape of shapes)
    for (const part of partsOf(shape)) {
      add(part.length);
      for (const ring of part) {
        add(ring.length);
        for (const p of ring)
          for (let i = 0; i < 2; i++) {
            value[0] = p[i] + 0;
            add(bits[0]);
            add(bits[1]);
          }
      }
    }
  return hash >>> 0;
}

export type StoredLine = { dashed: boolean; runs: Ring };
export type FittedState = {
  from: number;
  to: number;
  // The signature of the outlines before the fit.
  source: number;
  shapes: StoredShape[];
  // Border lines that are drawn apart from the outline, by row.
  lines: Record<number, StoredLine[]>;
  // The same for countries whose rows share edges. See exteriorBorders.
  exteriors: Record<number, StoredLine[]>;
};
// One file for each period. It names the list of shores that it counts in.
export type StoredFile = { shores: string; states: FittedState[] };
