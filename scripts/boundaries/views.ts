import { strict as assert } from "node:assert";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { toPolities } from "../../src/data/loader.ts";
import { mergeYear, runtimeOverlays } from "../../src/data/merge.ts";
import { displayBorders } from "../../src/globe/border-display.ts";
import { isLand, shoreFit } from "../../src/globe/shore-fit.ts";
type Camera = [number, number, number];
const rad = Math.PI / 180;
export function visible([lat, lng, h]: Camera, x: number, y: number) {
  const phi = y * rad,
    theta = lat * rad,
    delta = (x - lng) * rad,
    c = Math.cos(phi),
    s = Math.sin(phi);
  const east = c * Math.sin(delta),
    north = s * Math.cos(theta) - c * Math.cos(delta) * Math.sin(theta),
    dot = c * Math.cos(delta) * Math.cos(theta) + s * Math.sin(theta);
  const range = ((1 + h) / 1.00069 - dot) * Math.tan(25 * rad) * 0.94;
  return (
    dot * (1 + h) > 1.00069 && Math.max(Math.abs(east), Math.abs(north)) < range
  );
}
export function planFrames(polys: number[][][][]) {
  const frames: Camera[] = [],
    map = new Map<string, number>();
  function camera(lat: number, lng: number, h: number) {
    const a: Camera = [+lat.toFixed(6), +lng.toFixed(6), +h.toFixed(6)];
    if (!map.has(a.join())) map.set(a.join(), frames.push(a) - 1);
    return map.get(a.join())!;
  }
  const components = polys.map((poly) => {
    const points: number[][] = [];
    let west = 180,
      east = -180,
      south = 90,
      north = -90;
    for (const ring of poly)
      for (let j = 1; j < ring.length; j++) {
        const [x, y] = ring[j - 1],
          [u, v] = ring[j];
        const n = Math.ceil(Math.hypot(x - u, y - v) / 0.08);
        for (let i = 0; i < n; i++)
          points.push([x + ((u - x) * i) / n, y + ((v - y) * i) / n]);
        west = Math.min(west, x);
        east = Math.max(east, x);
        south = Math.min(south, y);
        north = Math.max(north, y);
      }
    const lat = (north + south) / 2,
      lng = (west + east) / 2;
    let altitude = 0.08;
    while (
      altitude < 3 &&
      !points.every(([x, y]) => visible([lat, lng, altitude], x, y))
    )
      altitude = Math.min(3, altitude * 1.25);
    const overview = camera(lat, lng, altitude);
    const walk = new Set<number>();
    for (const [x, y] of points) {
      let i = frames.findIndex((f) => f[2] === 0.08 && visible(f, x, y));
      if (i < 0) i = camera(y, x, 0.08);
      assert(visible(frames[i], x, y));
      walk.add(i);
    }
    const sides = [camera(lat, lng - 0.7, 0.08), camera(lat, lng + 0.7, 0.08)];
    return {
      overview,
      whole: points.every(([x, y]) => visible(frames[overview], x, y)),
      walk: [...walk],
      sides,
      samples: points.length,
    };
  });
  return { frames, components };
}
import { detailedLand } from "../build-land.ts";
export function flanks(frames: Camera[], points: number[][]) {
  const pairs = new Set<string>();
  for (const [x, y] of points) {
    const side = (sign: number) => {
      let i = frames.findIndex(
        (f) =>
          f[2] === 0.08 &&
          (f[1] - x) * sign >= 0.6 &&
          [-0.35, 0.35].every((dx) =>
            [-0.35, 0.35].every((dy) => visible(f, x + dx, y + dy)),
          ),
      );
      if (i < 0)
        i =
          frames.push([+y.toFixed(6), +(x + sign * 0.95).toFixed(6), 0.08]) - 1;
      assert(visible(frames[i], x, y));
      return i;
    };
    pairs.add([side(-1), side(1)].join());
  }
  return [...pairs].map((s) => s.split(",").map(Number));
}
const dir = "coverage/boundaries/",
  docs = "docs/review/boundaries/";
const read = (file: string) => readFileSync(file, "utf8"),
  hash = (s: string) => createHash("sha256").update(s).digest("hex");
if (import.meta.main) {
  const data = read(dir + "components.json");
  assert.equal(
    hash(data),
    JSON.parse(read(docs + "islands.json")).componentDigest,
  );
  const parts: [number, number, number, string][] = JSON.parse(data);
  const inv = read(dir + "inventory.jsonl")
    .trim()
    .split("\n")
    .map((l) => JSON.parse(l));
  const atlas = JSON.parse(read("public/data/base/coast.json"));
  const all = runtimeOverlays(
    JSON.parse(read("public/data/overlay/east-asia.geojson")).features,
    false,
  );
  const prior = all.filter((f) => !/(lantau|zhoushan)$/.test(f.properties.id));
  const out = dir + "screens/";
  mkdirSync(out, { recursive: true });
  const land = (await detailedLand()).features.flatMap(({ geometry: g }) =>
    g.type === "Polygon" ? [g.coordinates] : g.coordinates,
  );
  const patches = read(dir + "patches.jsonl")
    .trim()
    .split("\n")
    .map((s, i) => ({ ...JSON.parse(s), i }))
    .filter((p) => p.exposed > 0.001);
  assert.equal(
    patches.length,
    JSON.parse(read(docs + "patches.json")).candidates,
  );
  let inspected = 0;
  const views = [];
  let count = 0,
    bad = 0;
  for (const [v, state] of inv.entries()) {
    const list = parts.filter((p) => p[0] === v);
    if (!list.length) continue;
    const base = toPolities(JSON.parse(read("public/data/base/" + state.file)));
    const compose = (old: boolean) =>
      mergeYear(
        base,
        old ? prior : all,
        state.start,
        new Set(state.choices),
      ).map((f) =>
        old && f.properties.row === 52
          ? { ...f, properties: { ...f.properties, row: -1 } }
          : f,
      );
    const raw = compose(false),
      old = compose(true);
    const changed = JSON.stringify(raw) !== JSON.stringify(old);
    const show = (rows: typeof raw) =>
      shoreFit(displayBorders(rows), (x, y) => isLand(atlas, x, y));
    const fills = show(raw),
      before = changed ? show(old) : fills;
    const poly = (g: (typeof fills)[number]["geometry"]) =>
      g.type === "Polygon" ? [g.coordinates] : g.coordinates;
    const current = list.map(([, i, j, id]) => {
      assert.equal(fills[i].properties.id, id);
      return poly(fills[i].geometry)[j];
    });
    const previous = changed
      ? before.flatMap((f) =>
          list.some((p) => p[3] === f.properties.id) ? poly(f.geometry) : [],
        )
      : [];
    const plan = planFrames([...current, ...previous]);
    const frames = plan.frames;
    const countries = [...new Set(list.map((p) => p[3]))].map((id) => {
      const parts = current.filter((_, j) => list[j][3] === id);
      const group = planFrames([parts.flat()]);
      assert(group.components[0].whole);
      const camera = group.frames[group.components[0].overview];
      const i = frames.findIndex((f) => f.join() === camera.join());
      return [id, i < 0 ? frames.push(camera) - 1 : i];
    });
    const exposures = patches
      .filter((p) => p.view === v)
      .map(({ i, p, box }) => {
        inspected++;
        const points = box
          ? [
              [box[0], box[1]],
              [box[0], box[3]],
              [box[2], box[1]],
              [box[2], box[3]],
            ]
          : land[p].flat();
        return [i, flanks(frames, points)];
      });
    count += frames.length * (changed ? 2 : 1);
    bad += plan.components.filter((p) => !p.whole).length;
    views.push({
      v,
      start: state.start,
      end: state.end,
      choices: state.choices,
      file: state.file,
      changed,
      frames,
    });
    writeFileSync(
      out + v + ".json",
      JSON.stringify({
        list,
        countries,
        exposures,
        components: plan.components,
        frames,
        after: hash(JSON.stringify(fills)),
        before: hash(JSON.stringify(before)),
      }),
    );
  }
  assert.equal(inspected, patches.length);
  writeFileSync(out + "index.json", JSON.stringify(views));
  console.log({
    count,
    bad,
    views: views.length,
    changed: views.filter((v) => v.changed).length,
  });
}
