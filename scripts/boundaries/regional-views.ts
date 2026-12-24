import { polarContacts, needsView } from "./polar-1000-camera.ts";
import { sam1000Contacts } from "./sam-1000-camera.ts";
import {
  america1000Contacts,
  america1000Masks,
  america1000Changed,
} from "./america-1000-camera.ts";
import {
  africa1000Changed,
  africa1000Contacts,
  beforeAfrica1000,
} from "./africa-1000-camera.ts";
import { beforeEurope1000, europe1000Contacts } from "./europe-1000-camera.ts";
import { beforeWest1000, west1000Contacts } from "./west-1000-camera.ts";
import { southLater } from "./south-1000-camera.ts";
import { maritimeContacts } from "./sea-1000-camera.ts";
import { sam500Contacts } from "./south-america.ts";
import { america500Contacts, americaCEContacts } from "./america-500-camera.ts";
import { africa500Contacts } from "./africa-500-camera.ts";
import { auditBudget } from "./budget.ts";
import { beforeEurope500, europe500Contacts } from "./europe-500-camera.ts";
import { beforeWest500, west500Contacts } from "./west-500-camera.ts";
import { central500Contacts } from "./central-500-camera.ts";
import { southContacts } from "./south-500-camera.ts";
import { seaContacts } from "./sea-500-camera.ts";
import { medievalContacts, laterContacts } from "./east-500-camera.ts";
import {
  withoutSouth500,
  withoutSea500,
  withoutMedievalNodes,
} from "../../src/data/display-cuts.ts";
import { beforeAfricaCE, africaCEContacts } from "./africa-ce-camera.ts";
import { beforeEuropeCE, europeCEContacts } from "./europe-ce-camera.ts";
import { beforeLanka, beforeWestCE } from "../../src/data/roman-islands.ts";
import { westContacts as westCEContacts } from "./west-ce-camera.ts";
import { beforeCentralCE, centralContacts } from "./central-ce-camera.ts";
import { beforeSouthCE } from "./south-ce-camera.ts";
import { beforeSeaCE } from "./sea-ce-camera.ts";
import { eastContacts, beforeEastCE } from "./east-ce-camera.ts";
import { africaContacts, locations } from "./africa-camera.ts";
import { beforeEastern, romanNotes } from "../../src/data/roman-islands.ts";
import { europeContacts } from "./europe-camera.ts";
import { westContacts, preWestFills } from "./west-camera.ts";
import { batchArgs } from "./batch-args.ts";
import { beforeCentral, contactCamera } from "./central-camera.ts";
import { strict as assert } from "node:assert";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { detailedLand } from "../build-land.ts";
import { toPolities } from "../../src/data/loader.ts";
import { beforeSouth } from "./before-south.ts";
import { mergeYear, runtimeOverlays } from "../../src/data/merge.ts";
import { displayBorders } from "../../src/globe/border-display.ts";
import { isLand, shoreFit } from "../../src/globe/shore-fit.ts";
import { planFrames, flanks } from "./views.ts";
export function targets(key: string, land: number[][][][]) {
  const [p, x, y] = key.split(",").map(Number);
  if (!key.includes(",")) return land[p].flat();
  return [x, x + 1].flatMap((i) => [y, y + 1].map((j) => [i / 2, j / 2]));
}
export const { name } = batchArgs(process.argv),
  sam500 = name === "2-south-america" || name === "3-south-america",
  america1000 = name === "3-north-america-caribbean-replay",
  america500 = america1000 || name === "2-north-america-caribbean",
  africa500 = name === "2-africa-replay" || name === "3-africa-atlantic",
  africaCE = name === "1-africa",
  europeCE = name === "1-europe",
  europe500 = name === "2-europe" || name === "3-europe",
  west500 = name === "2-west-asia" || name === "3-west-asia-aegean",
  westCE = name === "1-west-asia",
  centralCE =
    name === "1-central-north-asia" || name === "3-central-north-asia",
  southCE = name === "1-south-asia",
  seaCE = name === "1-southeast-asia",
  south500 = name === "2-south-asia" || name === "3-south-asia",
  sea500 = name === "2-southeast-asia" || name === "3-southeast-asia",
  east500 = name === "2-east-asia" || name === "3-east-asia",
  eastCE = name === "1-east-asia",
  africa = name === "0-africa",
  europe = name === "0-europe",
  west = name === "0-west-asia",
  south = name === "0-south-asia",
  central = name === "0-central-north-asia",
  sea = name === "0-southeast-asia";
export const root = "coverage/boundaries/",
  docs = "docs/review/boundaries/",
  dir = root + name + "/",
  out = dir + "screens/";
export const hash = (s: string | Buffer) =>
  createHash("sha256").update(s).digest("hex");
export function get(path: string, digest?: string) {
  const s = readFileSync(path, "utf8");
  if (digest) assert.equal(hash(s), digest);
  return JSON.parse(s);
}
// Enclose 75–81 E, 8–12 N in a 4 degree cap. Use the diagonal
// field of view and include an extra margin at the horizon.
export function nearSouth([y, x, h]: number[]) {
  const c = Math.PI / 180,
    d = Math.max(
      0,
      Math.acos(
        Math.sin(y * c) * Math.sin(10 * c) +
          Math.cos(y * c) * Math.cos(10 * c) * Math.cos((x - 78) * c),
      ) -
        4 * c,
    );
  return (
    d < Math.acos(1 / (1 + h)) + 0.02 &&
    Math.sin(d) < (1 + h - Math.cos(d)) * 0.69 + 0.005
  );
}
if (import.meta.main) {
  const archive = docs + "pre-south/";
  const old = !sea
    ? []
    : get(archive + "cameras.json", get(archive + name + "-views.json").index);
  const east = !sea
    ? []
    : get(root + "screens/index.json", get(docs + "views.json").index);
  const prior = get(archive + "geometry.json");
  const forward = get(docs + name + ".json"),
    islands = get(docs + name + "-islands.json");
  const catalog = get(dir + "catalog.json", forward.catalog);
  const inv = readFileSync(root + "inventory.jsonl", "utf8")
    .trim()
    .split("\n")
    .map((s) => JSON.parse(s));
  const parts: [number, number, number, string][] = get(
    dir + "components.json",
    islands.components,
  );
  const land = (await detailedLand()).features.flatMap(({ geometry: g }) =>
    g.type === "Polygon" ? [g.coordinates] : g.coordinates,
  );
  const atlas = get("public/data/base/coast.json");
  const overlays = runtimeOverlays(
    get("public/data/overlay/east-asia.geojson").features,
    false,
  );
  const views = [];
  const centralIndex = west
    ? get(root + "0-central-north-asia/screens/index.json")
    : [];
  const pace = auditBudget();
  let inspected = 0;
  mkdirSync(out, { recursive: true });
  for (const { v, dates, choices, observation } of get(
    dir + "states.json",
    forward.ledger,
  )) {
    await pace();
    const list = parts.filter((p) => p[0] === v);
    if (!needsView(list.length, forward.observations[observation].exposures))
      continue;
    const file = inv[v].file;
    const base = toPolities(get("public/data/base/" + file));
    const show = (y: number) =>
      shoreFit(
        displayBorders(mergeYear(base, overlays, y, new Set(choices))),
        (x, y) => isLand(atlas, x, y),
      );
    const fills = show(dates[0]),
      after = hash(JSON.stringify(fills));
    assert.equal(after, hash(JSON.stringify(show(dates[1]))));
    const polys = list.map(([, i, j, id]) => {
      assert.equal(fills[i].properties.id, id);
      const g = fills[i].geometry;
      return (g.type === "Polygon" ? [g.coordinates] : g.coordinates)[j];
    });
    const { frames, components } = planFrames(polys);
    assert(components.every((p) => p.whole && p.walk.length));
    function append(f: (typeof frames)[number]) {
      const i = frames.findIndex((x) => x.join() === f.join());
      return i < 0 ? frames.push(f) - 1 : i;
    }
    const countries = [...new Set(list.map((x) => x[3]))].map((id) => {
      const group = planFrames([
        polys.filter((_, i) => list[i][3] === id).flat(),
      ]);
      assert(group.components[0].whole);
      return [id, append(group.frames[group.components[0].overview])];
    });
    assert.deepEqual(islands.transfers, []);
    const transfers = !sea
      ? []
      : get(archive + name + "-islands.json")
          .transfers.filter((t: { v: number }) => t.v === v)
          .map(
            ({
              box: [x, y, u, w],
              neighbour,
            }: {
              box: number[];
              neighbour: number;
            }) => [neighbour, append([(y + w) / 2, (x + u) / 2, 0.08])],
          );
    const obs = forward.observations[observation];
    const { results } = get(dir + observation + ".json", obs.digest);
    const exposures = results.flatMap(
      ({ exposed }: { exposed: number }, i: number) =>
        exposed > 0.001
          ? [[i, flanks(frames, targets(catalog.windows[i][0], land))]]
          : [],
    );
    assert.equal(exposures.length, obs.exposures);
    inspected += exposures.length;
    let before =
      south && v < 50
        ? after
        : south
          ? hash(
              JSON.stringify(
                shoreFit(
                  displayBorders(
                    beforeSouth(
                      mergeYear(base, overlays, dates[0], new Set(choices)),
                    ),
                  ),
                  (x, y) => isLand(atlas, x, y),
                ),
              ),
            )
          : prior[v];
    const contact = contactCamera(v);
    const regression = [];
    if (!south && !sea) {
      before = after;
      if (name === "3-polar-remote") {
        for (const [y, x] of list.length
          ? polarContacts
          : polarContacts.slice(0, 1))
          for (const dx of [-0.7, 0, 0.7]) append([y, x + dx, 0.08]);
      }
      if (name === "2-central-north-asia") {
        for (const [y, x] of central500Contacts(dates[0]))
          for (const dx of [-0.7, 0, 0.7]) append([y, x + dx, 0.08]);
      }
      if (sam500 || america500 || name === "1-north-america-caribbean") {
        if (america1000) {
          const rows = mergeYear(base, overlays, dates[0], new Set(choices));
          before = hash(
            JSON.stringify(
              shoreFit(
                displayBorders(beforeEastern(rows, america1000Masks)),
                (x, y) => isLand(atlas, x, y),
              ),
            ),
          );
          assert.equal(before !== after, america1000Changed(dates[0]));
        }
        const contacts = america1000
          ? america1000Contacts
          : sam500
            ? name === "3-south-america"
              ? sam1000Contacts
              : sam500Contacts
            : america500
              ? america500Contacts
              : americaCEContacts;
        for (const [y, x] of contacts)
          for (const dx of [-0.7, 0, 0.7]) append([y, x + dx, 0.08]);
      }
      if (africaCE || africa500) {
        const rows = mergeYear(base, overlays, dates[0], new Set(choices));
        before = hash(
          JSON.stringify(
            shoreFit(
              displayBorders(
                (dates[0] >= 1000 ? beforeAfrica1000 : beforeAfricaCE)(rows),
              ),
              (x, y) => isLand(atlas, x, y),
            ),
          ),
        );
        assert.equal(
          before !== after,
          dates[0] >= 1000
            ? africa1000Changed(dates[0])
            : africa500
              ? dates[0] >= 536 && dates[1] <= 869
              : dates[0] < 395,
        );
        for (const [y, x] of dates[0] >= 1000
          ? africa1000Contacts
          : africa500
            ? africa500Contacts
            : africaCEContacts)
          for (const dx of [-0.7, 0, 0.7]) append([y, x + dx, 0.08]);
      }
      if (europe500 || west500 || europeCE || westCE) {
        const rows = mergeYear(base, overlays, dates[0], new Set(choices));
        before = hash(
          JSON.stringify(
            shoreFit(
              displayBorders(
                europe500
                  ? (dates[0] >= 1000 ? beforeEurope1000 : beforeEurope500)(
                      rows,
                    )
                  : west500
                    ? (dates[0] >= 1000 ? beforeWest1000 : beforeWest500)(rows)
                    : europeCE
                      ? beforeEuropeCE(rows)
                      : beforeWestCE(rows),
              ),
              (x, y) => isLand(atlas, x, y),
              false,
              europe500
                ? "preEurope500"
                : west500 || europeCE
                  ? "baseline"
                  : "current",
            ),
          ),
        );
        assert.notEqual(before, after);
        for (const [y, x] of europe500
          ? dates[0] >= 1000
            ? europe1000Contacts
            : europe500Contacts(dates[0])
          : west500
            ? dates[0] >= 1000
              ? west1000Contacts
              : west500Contacts(dates[0])
            : europeCE
              ? europeCEContacts
              : westCEContacts)
          for (const dx of [-0.7, 0, 0.7]) append([y, x + dx, 0.08]);
      }
      if (centralCE) {
        const rows = mergeYear(base, overlays, dates[0], new Set(choices));
        before = hash(
          JSON.stringify(
            shoreFit(displayBorders(beforeCentralCE(rows)), (x, y) =>
              isLand(atlas, x, y),
            ),
          ),
        );
        assert.equal(
          before !== after,
          (v >= 156 && v <= 165) || v === 174 || v === 358,
        );
        for (const [y, x] of centralContacts(dates[0]))
          for (const dx of [-0.7, 0, 0.7]) append([y, x + dx, 0.08]);
      }
      if (southCE) {
        const rows = mergeYear(base, overlays, dates[0], new Set(choices));
        const original = shoreFit(displayBorders(beforeSouthCE(rows)), (x, y) =>
          isLand(atlas, x, y),
        );
        before = hash(JSON.stringify(original));
        assert.notEqual(before, after);
        const contacts = [
          [8.2, 79.75],
          [6.48, 81.67],
          [9.51, 80.5],
          [9.21, 80.85],
          [7.55, 81.76],
        ];
        if (dates[0] <= 305) contacts.push([8.316, 77.188], [10.54, 76.86]);
        if (dates[0] >= 490) contacts.push([25.779, 89.875], [23.784, 68.585]);
        for (const [y, x] of contacts)
          for (const dx of [-0.7, 0, 0.7]) append([y, x + dx, 0.08]);
        if (v === 131 || v === 132)
          assert.deepEqual(
            list.filter((p) => p[3] === "Q25979").map((p) => p[1]),
            [28, v === 131 ? 33 : 31],
          );
      }
      if (seaCE && dates[0] >= 207) {
        const rows = mergeYear(base, overlays, dates[0], new Set(choices));
        const original = shoreFit(displayBorders(beforeSeaCE(rows)), (x, y) =>
          isLand(atlas, x, y),
        ).map((f, i) =>
          f.properties.row === undefined && rows[i].properties.row !== undefined
            ? {
                ...f,
                properties: { ...f.properties, row: rows[i].properties.row },
              }
            : f,
        );
        before = hash(JSON.stringify(original));
        assert.notEqual(before, after);
        const contacts = [
          [13.078892, 108.353988],
          [11.53, 108.8],
        ];
        if (dates[0] === 347) contacts.push([15.796, 80.27]);
        if (dates[0] >= 476 && dates[0] <= 489) contacts.push([23.784, 68.585]);
        for (const [y, x] of contacts)
          for (const dx of [-0.7, 0, 0.7]) append([y, x + dx, 0.08]);
      }
      if (eastCE || east500 || south500 || sea500) {
        const rows = mergeYear(base, overlays, dates[0], new Set(choices));
        before = hash(
          JSON.stringify(
            shoreFit(
              displayBorders(
                south500
                  ? withoutSouth500(beforeLanka(rows))
                  : sea500
                    ? withoutSea500(beforeEastern(rows, [6797, 3891]))
                    : east500
                      ? withoutMedievalNodes(beforeEastern(rows))
                      : beforeEastCE(rows),
              ),
              (x, y) => isLand(atlas, x, y),
            ),
          ),
        );
        const active = south500
          ? (name === "3-south-asia" ? southLater : southContacts)(v)
          : sea500
            ? (name === "3-southeast-asia" ? maritimeContacts : seaContacts)(v)
            : east500
              ? (name === "3-east-asia" ? laterContacts : medievalContacts)(v)
              : eastContacts(dates[0], choices);
        assert.equal(before !== after, active.length > 0);
        for (const [y, x] of active)
          for (const dx of [-0.7, 0, 0.7]) append([y, x + dx, 0.08]);
      }
      if (africa) {
        const rows = mergeYear(base, overlays, dates[0], new Set(choices));
        before = hash(
          JSON.stringify(
            shoreFit(displayBorders(beforeEastern(rows)), (x, y) =>
              isLand(atlas, x, y),
            ),
          ),
        );
        const active = africaContacts(dates[0]);
        assert.equal(before !== after, active.length > 0);
        for (const rule of active) {
          const [y, x] = locations[rule.index];
          for (const dx of [-0.7, 0, 0.7]) append([y, x + dx, 0.08]);
        }
      }
      if (europe) {
        const rows = mergeYear(base, overlays, dates[0], new Set(choices));
        const priorRows = rows.map((f) =>
          romanNotes(f.properties).length
            ? { ...f, properties: { ...f.properties } }
            : f,
        );
        before = hash(
          JSON.stringify(
            shoreFit(displayBorders(priorRows), (x, y) => isLand(atlas, x, y)),
          ),
        );
        assert.equal(before !== after, europeContacts(v).length > 0);
        const points = europeContacts(v);
        if (v === 31) points.push([47.228, 38.604], [47.25, 38.75]);
        if (v === 36 || v === 40) points.push([45.165, 33.55]);
        for (const [y, x] of points)
          for (const offset of [-0.7, 0, 0.7]) append([y, x + offset, 0.08]);
      }
      if (west && westContacts(v).length) {
        const rows = mergeYear(base, overlays, dates[0], new Set(choices));
        const earlier = shoreFit(displayBorders(preWestFills(rows)), (x, y) =>
          isLand(atlas, x, y),
        );
        before = hash(
          JSON.stringify(
            earlier.map((f, i) =>
              f.properties.row === -1
                ? { ...f, properties: rows[i].properties }
                : f,
            ),
          ),
        );
        assert.notEqual(before, after);
        for (const [y, x] of westContacts(v))
          for (const offset of [-0.7, 0, 0.7]) append([y, x + offset, 0.08]);
        const priorView = centralIndex.find((a: { v: number }) => a.v === v);
        if (priorView)
          for (const [i, f] of priorView.frames.entries())
            regression.push([i, append(f)]);
      }
      if (central && contact) {
        const rows = mergeYear(base, overlays, dates[0], new Set(choices));
        const earlier = shoreFit(displayBorders(beforeCentral(rows)), (x, y) =>
          isLand(atlas, x, y),
        );
        before = hash(
          JSON.stringify(
            earlier.map((f, i) =>
              f.properties.row === -1
                ? { ...f, properties: rows[i].properties }
                : f,
            ),
          ),
        );
        assert.notEqual(before, after);
        const [y, x] = contact;
        for (const offset of [-0.7, 0, 0.7]) append([y, x + offset, 0.08]);
        const nearby = get(root + "0-south-asia/screens/index.json").find(
          (item: { v: number }) => item.v === v,
        ) ?? { frames: [] };
        for (const [i, f] of nearby.frames.entries()) {
          const [lat, lng, h] = f,
            c = Math.PI / 180,
            Y = v === 24 ? 38.5 : 46,
            X = v === 24 ? 38 : 36;
          const d = Math.max(
            0,
            Math.acos(
              Math.sin(lat * c) * Math.sin(Y * c) +
                Math.cos(lat * c) * Math.cos(Y * c) * Math.cos((lng - X) * c),
            ) -
              4 * c,
          );
          if (
            d < Math.acos(1 / (1 + h)) + 0.02 &&
            Math.sin(d) < (1 + h - Math.cos(d)) * 0.69 + 0.005
          )
            regression.push([i, append(f)]);
        }
      }
    }
    if (south) {
      assert.equal(before !== after, v >= 50 && v <= 105);
      if (v >= 50)
        for (const [lat, lng] of [
          [10.794473, 76.3135],
          [8.308174, 77.18173],
          [10.522321, 76.857428],
        ])
          for (const offset of [-0.5, 0, 0.5])
            append([lat, lng + offset, 0.08]);
    }
    const previous = !sea
      ? { start: dates[0], end: dates[1], choices, file, frames: [] }
      : old.find((a: { v: number }) => a.v === v);
    assert.deepEqual(
      [previous.start, previous.end, previous.choices, previous.file],
      [...dates, choices, file],
    );
    const replay = previous.frames.map(append);
    const eastReplay =
      !sea || v < 50
        ? []
        : east
            .find((a: { v: number }) => a.v === v)
            .frames.flatMap((f: (typeof frames)[number], i: number) =>
              nearSouth(f) ? [[i, append(f)]] : [],
            );
    const plan = JSON.stringify({
      replay,
      eastReplay,
      ...(central || west ? { regression } : {}),
      v,
      list,
      countries,
      components,
      frames,
      transfers,
      exposures,
      before,
      after,
    });
    writeFileSync(out + v + ".json", plan);
    views.push({
      v,
      start: dates[0],
      end: dates[1],
      choices,
      file,
      frames,
      changed: !sea && before !== after,
      ...(america1000 ? { cozumel: true } : {}),
      ...(africa ? { eastern: true } : {}),
      ...(africaCE || africa500 ? { malta: true, tunisia: true } : {}),
      ...(europe500 ? { europe500 } : {}),
      ...(west500 ? { west500 } : {}),
      ...(europeCE ? { europeCE } : {}),
      ...(westCE ? { westCE } : {}),
      ...(centralCE ? { centralCE } : {}),
      ...(southCE ? { southCE } : {}),
      ...(seaCE ? { seaCE } : {}),
      ...(south500 ? { south500 } : {}),
      ...(sea500 ? { sea500 } : {}),
      ...(east500 ? { east500 } : {}),
      ...(eastCE ? { eastCE: true, eastern: true } : {}),
      ...(europe ? { roman: true } : {}),
      ...(west ? { west } : {}),
      ...(central ? { central } : {}),
      ...(south ? { south } : {}),
      digest: hash(plan),
      ...(east500 ? { strokeVersion: 2 } : {}),
    });
  }
  assert.equal(
    inspected,
    forward.sequence.reduce(
      (sum: number, [, i]: number[]) => sum + forward.observations[i].exposures,
      0,
    ),
  );
  assert.equal(
    views.filter((v) => get(out + v.v + ".json", v.digest).list.length).length,
    forward.expected.views,
  );
  writeFileSync(out + "index.json", JSON.stringify(views));
  console.log(
    views.length,
    inspected,
    views.reduce((s, v) => s + v.frames.length, 0),
  );
}
