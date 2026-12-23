// Stands in for three-geojson-geometry (MIT, Vasco Asturiano), which the build
// points at this file. See cap-mesh.ts: same lines, without measuring edges.
import { BufferGeometry, Float32BufferAttribute } from "three";
// @ts-expect-error The package has types for its own entry only.
import Original from "../../node_modules/three-geojson-geometry/dist/three-geojson-geometry.mjs";
import type { Geometry, Position } from "geojson";
import { hasShortEdges, sphere } from "./cap-mesh.ts";

const strokes = new WeakMap<Position[][], BufferGeometry>();
export default function CapStroke(
  geoJson: Geometry,
  radius = 1,
  resolution = 5,
): BufferGeometry {
  if (
    geoJson.type !== "Polygon" ||
    resolution !== 1 ||
    !hasShortEdges(geoJson.coordinates, resolution)
  )
    return new Original(geoJson, radius, resolution);
  const rings = geoJson.coordinates;
  const known = strokes.get(rings);
  if (known) return known;
  const points = rings.flat();
  const indices: number[] = [];
  const mesh = new BufferGeometry();
  let start = 0,
    outer = 0;
  for (const ring of rings) {
    for (let i = start + 1; i < start + ring.length; i++) {
      const [a] = points[i - 1],
        [b] = points[i];
      // Data stops at 180 degrees. That is no border, so draw no line there.
      if (a !== b || Math.abs(a) !== 180) indices.push(i - 1, i);
    }
    if (!start) outer = indices.length;
    start += ring.length;
  }
  mesh.addGroup(0, outer, 0);
  if (rings.length > 1) mesh.addGroup(outer, indices.length - outer, 1);
  mesh.setIndex(indices);
  mesh.setAttribute(
    "position",
    new Float32BufferAttribute(sphere(points, points.length, radius), 3),
  );
  strokes.set(
    rings,
    Object.assign(mesh, {
      type: "GeoJsonGeometry",
      parameters: { geoJson, radius, resolution },
    }),
  );
  return mesh;
}
