import type { GlobeInstance } from "globe.gl";
import {
  BufferGeometry,
  Float32BufferAttribute,
  Mesh,
  Group,
  type Material,
} from "three";
import { surface } from "./surface";
import { tileBounds, type CoastTile } from "./world-coast";

export function coastMesh(
  globe: GlobeInstance,
  id: number,
  tile: CoastTile,
  landMaterial: Material,
) {
  const group = new Group();
  const [west, south] = tileBounds(id);
  const layers = [surface.ocean, surface.land].map((height) => {
    const positions: number[] = [],
      normals: number[] = [],
      indices: number[] = [];
    const ids = new Map<number, number>();
    function point(u: number, v: number) {
      const key = u * 10000001 + v;
      let index = ids.get(key);
      if (index !== undefined) return index;
      index = positions.length / 3;
      ids.set(key, index);
      const { x, y, z } = globe.getCoords(
        south + v / 1e6,
        west + u / 1e6,
        height,
      );
      positions.push(x, y, z);
      const length = Math.hypot(x, y, z);
      normals.push(x / length, y / length, z / length);
      return index;
    }
    return { point, positions, normals, indices };
  });
  for (let i = 0; i < 400; i++) {
    const cell = typeof tile === "number" ? tile : tile[i];
    const u = (i % 20) * 500000,
      v = Math.floor(i / 20) * 500000;
    if (typeof cell === "number") {
      const { point, indices } = layers[cell];
      const a = point(u, v),
        b = point(u + 500000, v),
        c = point(u + 500000, v + 500000),
        d = point(u, v + 500000);
      indices.push(a, b, c, a, c, d);
    } else {
      const [coords, land, water] = cell;
      for (const [j, faces] of [water, land].entries()) {
        const { point, indices } = layers[j];
        for (const index of faces)
          indices.push(point(u + coords[index * 2], v + coords[index * 2 + 1]));
      }
    }
  }
  for (const [j, { positions, normals, indices }] of layers.entries()) {
    if (!indices.length) continue;
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
    geometry.setAttribute("normal", new Float32BufferAttribute(normals, 3));
    geometry.setIndex(indices);
    const mesh = new Mesh(
      geometry,
      j === 0 ? globe.globeMaterial() : landMaterial,
    );
    // Only the ocean occludes historical fills. Islands remain selectable.
    if (j === 1) mesh.raycast = () => {};
    group.add(mesh);
  }
  return group;
}
