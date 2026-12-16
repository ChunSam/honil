import clip, { type MultiPolygon, type Polygon } from "polygon-clipping";
import { ShapeUtils, Vector2 } from "three";
import type { Cell, CoastTile } from "../src/globe/world-coast.ts";

function box(x: number, y: number, w: number, h: number): Polygon {
  return [
    [
      [x, y],
      [x + w, y],
      [x + w, y + h],
      [x, y + h],
      [x, y],
    ],
  ];
}

function cell(x: number, y: number, land: MultiPolygon): Cell {
  const vertices: number[] = [];
  const ids = new Map<string, number>();
  function triangles(parts: MultiPolygon) {
    const indices: number[] = [];
    for (const rings of parts) {
      const [outer, ...holes] = rings.map((r) =>
        r.slice(0, -1).map(([a, b]) => new Vector2(a, b)),
      );
      const faces = ShapeUtils.triangulateShape(outer, holes);
      const lookup = [outer, ...holes].flat().map((p) => {
        const a = Math.round((p.x - x) * 1e6),
          b = Math.round((p.y - y) * 1e6),
          key = a + "," + b;
        let id = ids.get(key);
        if (id === undefined) {
          id = vertices.length / 2;
          ids.set(key, id);
          vertices.push(a, b);
        }
        return id;
      });
      for (const face of faces) for (const i of face) indices.push(lookup[i]);
    }
    return indices;
  }
  const water = clip.difference(box(x, y, 0.5, 0.5), land);
  const result: Exclude<Cell, number> = [
    vertices,
    triangles(land),
    triangles(water),
  ];
  verifyCell(result);
  return result;
}

// Recursively clip only mixed rectangles. Once a rectangle is all sea
// or all land, descendants need only a bit indicating which grid to fill.
export function coastGrid(source: MultiPolygon) {
  const tiles: CoastTile[] = Array(648).fill(0);
  function visit(
    x: number,
    y: number,
    w: number,
    h: number,
    parts: MultiPolygon,
  ) {
    const uniform =
      parts.length === 0
        ? 0
        : parts.length === 1 &&
            parts[0].length === 1 &&
            parts[0][0].length === 5 &&
            parts[0][0].every(
              ([a, b]) => (a === x || a === x + w) && (b === y || b === y + h),
            )
          ? 1
          : null;
    if (uniform !== null || (w === 0.5 && h === 0.5)) {
      if (uniform === 0) return;
      for (let v = y; v < y + h; v += 0.5)
        for (let u = x; u < x + w; u += 0.5) {
          const col = Math.floor((u + 180) / 10),
            row = Math.floor((v + 90) / 10),
            id = row * 36 + col;
          let tile = tiles[id];
          if (typeof tile === "number")
            tiles[id] = tile = Array<Cell>(400).fill(0);
          tile[(v + 90 - row * 10) * 40 + (u + 180 - col * 10) * 2] =
            uniform ?? cell(u, v, parts);
        }
      return;
    }
    const splitX = w >= h;
    const span = Math.floor(splitX ? w : h) / 2;
    const dx = splitX ? span : 0,
      dy = splitX ? 0 : span;
    const a = splitX ? span : w,
      b = splitX ? h : span;
    visit(x, y, a, b, clip.intersection(parts, box(x, y, a, b)));
    visit(
      x + dx,
      y + dy,
      w - dx,
      h - dy,
      clip.intersection(parts, box(x + dx, y + dy, w - dx, h - dy)),
    );
  }
  visit(-180, -90, 360, 180, source);
  return tiles.map((t) =>
    Array.isArray(t) && t.every((c) => c === 1) ? 1 : t,
  );
}

// Twice the area in square microdegrees. Check both sides of every
// coastline before shipping a tile, including cells on the date line.
export function verifyCell([v, land, water]: Exclude<Cell, number>) {
  let total = 0;
  for (const indices of [land, water]) {
    for (let i = 0; i < indices.length; i += 3) {
      const a = indices[i] * 2,
        b = indices[i + 1] * 2,
        c = indices[i + 2] * 2;
      total +=
        (v[b] - v[a]) * (v[c + 1] - v[a + 1]) -
        (v[c] - v[a]) * (v[b + 1] - v[a + 1]);
    }
  }
  if (total !== 500000000000) throw Error("Incomplete coastal cell " + total);
}
