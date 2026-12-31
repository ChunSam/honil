// Stands in for three-conic-polygon-geometry (MIT, Vasco Asturiano), which the
// build points at this file. A cap on the globe has the same vertices, faces
// and texture positions as the package gives. It differs in cost only:
// surface.ts keeps every edge far below the one-degree resolution, so edges
// need no measuring, and an unchanged outline keeps its mesh. Caps are drawn
// without lighting, so they carry no normals.
import { BufferGeometry, Float32BufferAttribute } from "three";
// @ts-expect-error The package has types for its own entry only.
import Original from "../../node_modules/three-conic-polygon-geometry/dist/three-conic-polygon-geometry.mjs";
import { geoBounds } from "d3-geo";
import type { Polygon, Position } from "geojson";
import capEars, { flatten } from "./cap-ears.ts";
import CapTriangles from "./cap-triangles.ts";
import { booleanPointInPolygon } from "./point-in-polygon.ts";

type Rings = Position[][];

// A great circle is never longer than the straight line in degrees.
export function hasShortEdges(rings: Rings, limit: number) {
  const most = (limit * 0.9) ** 2;
  for (const ring of rings)
    for (let i = 1; i < ring.length; i++) {
      const dx = ring[i][0] - ring[i - 1][0],
        dy = ring[i][1] - ring[i - 1][1];
      if (!(dx * dx + dy * dy < most)) return false;
    }
  return true;
}

export function sphere(points: Iterable<Position>, count: number, r: number) {
  const out = new Float32Array(count * 3);
  let i = 0;
  for (const p of points) {
    const phi = ((90 - p[1]) * Math.PI) / 180,
      theta = ((90 - p[0]) * Math.PI) / 180;
    const ring = r * Math.sin(phi);
    out[i++] = ring * Math.cos(theta);
    out[i++] = r * Math.cos(phi);
    out[i++] = ring * Math.sin(theta);
  }
  return out;
}

// The package scatters samples about one degree apart along a spiral.
const total = Math.round(360 ** 2 / Math.PI);
let spiral: Position[] | undefined;
function samples(west: number, south: number, east: number, north: number) {
  if (!spiral) {
    const phi = (1 + Math.sqrt(5)) / 2;
    spiral = [];
    for (let i = 0; i < total; i++)
      spiral.push([
        (((i / phi) * 360) % 360) - 180,
        (Math.acos((2 * i) / total - 1) / Math.PI) * 180 - 90,
      ]);
  }
  const index = (lat: number) =>
    (total * (Math.cos(((lat + 90) * Math.PI) / 180) + 1)) / 2;
  const found: Position[] = [];
  const last = Math.floor(index(south));
  for (let i = Math.ceil(index(north)); i <= last; i++) {
    const p = spiral[i];
    if (p && p[0] >= west && p[0] <= east) found.push(p);
  }
  return found;
}

// West, south, east and north of an outline with short edges. geoBounds also
// follows the bulge of each great circle, at most 0.001 degrees here. Samples
// in that strip are outside the outline on the plane, where they are tested,
// so the plain extent finds the same ones. Leave the cases to geoBounds where
// the bulge, a pole, the date line or the winding could change the answer.
export function extent(rings: Rings) {
  let w = Infinity,
    s = Infinity,
    e = -Infinity,
    n = -Infinity,
    area = 0;
  for (const ring of rings)
    for (let i = 0; i < ring.length; i++) {
      const p = ring[i],
        x = p[0],
        y = p[1];
      if (x < w) w = x;
      if (x > e) e = x;
      if (y < s) s = y;
      if (y > n) n = y;
      if (i) area += (x - ring[i - 1][0]) * (y + ring[i - 1][1]);
    }
  const least = Math.min(e - w, n - s);
  if (
    area > 1e-6 &&
    w >= -180 &&
    e <= 180 &&
    e - w < 170 &&
    s > -88 &&
    n < 88 &&
    !(least > 0.99 && least < 1)
  )
    return [w, s, e, n];
  const [[west, south], [east, north]] = geoBounds({
    type: "Polygon",
    coordinates: rings,
  });
  return [west, south, east, north];
}

// Returns nothing for the rare outlines that the package must handle.
function build(rings: Rings, radius: number) {
  if (!hasShortEdges(rings, 1)) return;
  const outline: Polygon = { type: "Polygon", coordinates: rings };
  const [west, south, east, north] = extent(rings);
  if (!(west <= east) || north >= 89 || south <= -89) return;
  const points = rings.flat();
  const edge = points.length;
  if (Math.min(Math.abs(east - west), Math.abs(north - south)) >= 1)
    for (const p of samples(west, south, east, north))
      if (booleanPointInPolygon(p, outline)) points.push(p);
  let indices: number[];
  if (points.length === edge) {
    const { vertices, holes } = flatten(rings);
    indices = capEars(vertices, holes, 2);
  } else {
    indices = [];
    const { triangles } = CapTriangles.from(points);
    for (let i = 0; i < triangles.length; i += 3) {
      const a = triangles[i + 2],
        b = triangles[i + 1],
        c = triangles[i];
      if (a < edge || b < edge || c < edge) {
        const p = points[a],
          q = points[b],
          r = points[c];
        const middle = [(p[0] + q[0] + r[0]) / 3, (p[1] + q[1] + r[1]) / 3];
        if (!booleanPointInPolygon(middle, outline)) continue;
      }
      indices.push(a, b, c);
    }
  }
  let w = Infinity,
    s = Infinity,
    e = -Infinity,
    n = -Infinity;
  for (const p of points) {
    const x = p[0],
      y = p[1];
    if (x < w) w = x;
    if (x > e) e = x;
    if (y < s) s = y;
    if (y > n) n = y;
  }
  const uv = new Float32Array(points.length * 2);
  for (let i = 0; i < points.length; i++) {
    uv[2 * i] = e === w ? 0.5 : (points[i][0] - w) / (e - w);
    uv[2 * i + 1] = n === s ? 0.5 : (points[i][1] - s) / (n - s);
  }
  const geometry = new BufferGeometry();
  geometry.addGroup(0, indices.length, 0);
  geometry.setIndex(indices);
  geometry.setAttribute(
    "position",
    new Float32BufferAttribute(sphere(points, points.length, radius), 3),
  );
  geometry.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  return geometry;
}

// surface.ts hands out the same rings for an unchanged outline. Disposing a
// shared mesh only frees its copy on the graphics card until the next frame.
const meshes = new WeakMap<Rings, BufferGeometry>();
export default function CapMesh(
  polygonGeoJson: Rings,
  bottomHeight: number,
  topHeight: number,
  closedBottom: boolean,
  closedTop: boolean,
  includeSides: boolean,
  curvatureResolution: number,
): BufferGeometry {
  const cap =
    !closedBottom && closedTop && !includeSides && curvatureResolution === 1;
  const known = cap ? meshes.get(polygonGeoJson) : undefined;
  if (known) return known;
  const mesh = cap ? build(polygonGeoJson, topHeight) : undefined;
  if (!mesh)
    return new Original(
      polygonGeoJson,
      bottomHeight,
      topHeight,
      closedBottom,
      closedTop,
      includeSides,
      curvatureResolution,
    );
  meshes.set(
    polygonGeoJson,
    Object.assign(mesh, {
      type: "ConicPolygonGeometry",
      parameters: {
        polygonGeoJson,
        bottomHeight,
        topHeight,
        closedBottom,
        closedTop,
        includeSides,
        curvatureResolution,
      },
    }),
  );
  return mesh;
}
