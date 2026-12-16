import { expect, it } from "vitest";
import { Group, MeshBasicMaterial, Raycaster, Scene, Vector3 } from "three";
import type { GlobeInstance } from "globe.gl";
import { coastMesh } from "../src/globe/coast-mesh";
import { coastGrid } from "../scripts/world-coast";
import type { Polygon } from "polygon-clipping";

it("blocks hidden country hits only on visible water and keeps islands selectable", () => {
  const scene = new Scene(),
    ocean = new MeshBasicMaterial();
  const sphere = Object.assign(new Group(), { __globeObjType: "globe" });
  scene.add(sphere);
  const globe = {
    scene: () => scene,
    globeMaterial: () => ocean,
    getCoords: (y: number, x: number, z: number) => ({ x, y, z }),
  } as unknown as GlobeInstance;
  const island = [
    [1, 1],
    [1, 2],
    [2, 2],
    [2, 1],
    [1, 1],
  ];
  const id = 9 * 36 + 18;
  const tiles = coastGrid([[island] as Polygon]);
  const group = coastMesh(globe, id, tiles[id], new MeshBasicMaterial());
  sphere.add(group);
  const hits = (x: number) =>
    new Raycaster(
      new Vector3(x, 1.5, 5),
      new Vector3(0, 0, -1),
    ).intersectObject(sphere);
  expect(hits(0.5).length).toBeGreaterThan(0);
  expect(hits(1.5)).toHaveLength(0);
  group.removeFromParent();
  expect(hits(0.5)).toHaveLength(0);
});
