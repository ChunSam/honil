import type { GlobeInstance } from "globe.gl";
import { Mesh, type Material, type Group, type PerspectiveCamera } from "three";
import { coastMesh } from "./coast-mesh";
import {
  visibleTiles,
  viewRadius,
  type CoastAtlas,
  type CoastTile,
} from "./world-coast";

export function setupCoast(
  globe: GlobeInstance,
  atlas: CoastAtlas,
  land: Material,
) {
  const scene = globe.scene();
  const parent = scene.getObjectByProperty("__globeObjType", "globe") ?? scene;
  const detail = new Set(atlas.detail);
  const base = new Map<number, Group>();
  const fine = new Map<number, Group>();
  const pending = new Map<number, AbortController>();
  const shown = new Map<number, Group>();
  let wanted = new Set<number>();
  let detailed = false;
  const failed = new Map<number, number>();

  function show(id: number, group: Group) {
    const old = shown.get(id);
    if (old === group) return;
    old?.removeFromParent();
    parent.add(group);
    shown.set(id, group);
  }
  async function fetchTile(id: number) {
    const control = new AbortController();
    pending.set(id, control);
    try {
      const response = await fetch(
        `${import.meta.env.BASE_URL}data/base/coast/${id}.json`,
        { signal: control.signal },
      );
      if (!response.ok) throw Error("Missing coastline " + id);
      const tile: CoastTile = await response.json();
      if (control.signal.aborted) return;
      if (!Array.isArray(tile) || tile.length !== 400)
        throw Error("Invalid coastline " + id);
      const mesh = coastMesh(globe, id, tile, land);
      fine.set(id, mesh);
      show(id, mesh);
      trim();
    } catch (error) {
      if (!control.signal.aborted) {
        failed.set(id, Date.now() + 30000);
        console.warn("Keeping overview coast", error);
      }
    } finally {
      if (pending.get(id) === control) pending.delete(id);
      pump();
    }
  }
  function pump() {
    if (!detailed) return;
    for (const id of wanted) {
      if (pending.size >= 6) return;
      if (
        detail.has(id) &&
        !fine.has(id) &&
        !pending.has(id) &&
        (failed.get(id) ?? 0) < Date.now()
      )
        void fetchTile(id);
    }
  }
  function trim() {
    for (const [id, mesh] of fine) {
      if (fine.size <= 48) break;
      if (mesh.parent) continue;
      fine.delete(id);
      for (const child of mesh.children)
        if (child instanceof Mesh) child.geometry.dispose();
    }
  }
  function update() {
    const { lat, lng, altitude } = globe.pointOfView();
    const { fov, aspect, zoom } = globe.camera() as PerspectiveCamera;
    const radius = viewRadius(altitude, fov, aspect, zoom);
    wanted = new Set(visibleTiles(lat, lng, radius));
    detailed = altitude < (detailed ? 0.65 : 0.55);
    for (const [id, control] of pending)
      if (!detailed || !wanted.has(id)) {
        pending.delete(id);
        control.abort();
      }
    for (const [id, mesh] of shown)
      if (!wanted.has(id)) {
        mesh.removeFromParent();
        shown.delete(id);
      }
    for (const id of wanted) {
      if (!base.has(id))
        base.set(id, coastMesh(globe, id, atlas.overview[id], land));
      show(id, (detailed && fine.get(id)) || base.get(id)!);
    }
    trim();
    pump();
  }
  return Object.assign(update, {
    dispose() {
      detailed = false;
      for (const request of pending.values()) request.abort();
      for (const group of [...base.values(), ...fine.values()]) {
        group.removeFromParent();
        for (const child of group.children)
          if (child instanceof Mesh) child.geometry.dispose();
      }
    },
  });
}
