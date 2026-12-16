import { expect, it, vi } from "vitest";
import { coastGrid } from "../scripts/world-coast";
import { tileBounds, visibleTiles } from "../src/globe/world-coast";
import { MeshBasicMaterial, Scene } from "three";
import type { GlobeInstance } from "globe.gl";
import { setupCoast } from "../src/globe/coast";

it("partitions an island with a lagoon without overlapping land and water", () => {
  const tiles = coastGrid([
    [
      [
        [0, 0],
        [0, 1],
        [1, 1],
        [1, 0],
        [0, 0],
      ],
      [
        [0.1, 0.1],
        [0.4, 0.1],
        [0.4, 0.4],
        [0.1, 0.4],
        [0.1, 0.1],
      ],
    ],
  ]);
  expect(tiles).toHaveLength(648);
  const tile = tiles[9 * 36 + 18];
  if (typeof tile === "number") throw Error("lost island");
  expect(tile[1]).toBe(1);
  expect(tile[2]).toBe(0);
  const part = tile[0];
  if (typeof part === "number") throw Error("lost lagoon");
  expect(part[1].length).toBeGreaterThan(0);
  expect(part[2].length).toBeGreaterThan(0);
});
it("keeps both shores across the date line and covers a pole", () => {
  const nearby = visibleTiles(0, 179.9, 4);
  expect(nearby.map((i) => tileBounds(i)[0])).toContain(-180);
  expect(nearby.map((i) => tileBounds(i)[0])).toContain(170);
  expect(nearby.length).toBeLessThan(10);
  expect(visibleTiles(89, 0, 4)).toHaveLength(36);
});

it("keeps the overview on failure and discards late details after zooming out", async () => {
  const scene = new Scene();
  const ocean = new MeshBasicMaterial();
  const view = { lat: 5, lng: 5, altitude: 0.08 };
  const globe = {
    scene: () => scene,
    globeMaterial: () => ocean,
    getCoords: (y: number, x: number, z: number) => ({ x, y, z }),
    pointOfView: () => view,
    camera: () => ({ fov: 30, aspect: 1, zoom: 1 }),
  } as unknown as GlobeInstance;
  const update = setupCoast(
    globe,
    { overview: Array(648).fill(0), detail: [342] },
    new MeshBasicMaterial(),
  );
  let resolveLate!: (value: Response) => void;
  const late = new Promise<Response>((resolve) => {
    resolveLate = resolve;
  });
  const request = vi
    .fn()
    .mockReturnValueOnce(late)
    .mockResolvedValueOnce(new Response(null, { status: 404 }));
  vi.stubGlobal("fetch", request);
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  try {
    update();
    const overview = [...scene.children];
    expect(overview.length).toBeGreaterThan(0);
    view.altitude = 0.7;
    update();
    expect(request.mock.calls[0][1].signal.aborted).toBe(true);
    resolveLate(Response.json(Array(400).fill(1)));
    await new Promise((resolve) => setTimeout(resolve, 0));
    for (const mesh of overview) expect(mesh.parent).toBe(scene);
    view.altitude = 0.08;
    update();
    await vi.waitFor(() => expect(warn).toHaveBeenCalledOnce());
    update();
    expect(request).toHaveBeenCalledTimes(2);
    expect(scene.children).toEqual(overview);
  } finally {
    warn.mockRestore();
    vi.unstubAllGlobals();
  }
});
