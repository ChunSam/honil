import { it, expect } from "vitest";
import {
  graph,
  checkGraph,
  trace,
  maskErrors,
} from "../scripts/boundaries/graph";
import { isLand } from "../src/globe/shore-fit";
import type { CoastAtlas } from "../src/globe/world-coast";
const a = [
  [0, 0],
  [0, 1],
  [1, 1],
  [1, 0],
  [0, 0],
];
const b = [
  [1, 0],
  [1, 1],
  [2, 1],
  [2, 0],
  [1, 0],
];
const data = [[[a]], [[b]]];
it("stores a shared segment once and rejects broken orientation, missing holes or components", () => {
  const g = graph(data);
  expect(g.arcs.length).toBe(7);
  expect(g.paths[0][0][0][2]).toBe(~g.paths[1][0][0][0]);
  expect(trace(g)).toEqual(data);
  expect(() => checkGraph(g, [[[a, b]], [[b]]])).toThrow();
  expect(() => checkGraph(g, [[[a], [b]], [[b]]])).toThrow();
  g.paths[0][0][0][2] = ~g.paths[0][0][0][2];
  expect(() => checkGraph(g, data)).toThrow();
});
it("rejects a bow tie or open contour and retains a narrow enclave", () => {
  for (const r of [
    a.slice(1),
    [
      [0, 0],
      [1, 1],
      [1, 0],
      [0, 1],
      [0, 0],
    ],
  ])
    expect(() => checkGraph(graph([[[r]]]), [[[r]]])).toThrow();
  const hole = [
    [0.1, 0.1],
    [0.9, 0.1],
    [0.9, 0.11],
    [0.1, 0.1],
  ];
  const parts = [[[a, hole], [b]]];
  expect(trace(graph(parts))).toEqual(parts);
});
it("preserves distinct sides of the date line and polar tile joins", () => {
  const east = [
    [179, 89],
    [180, 90],
    [180, 89],
    [179, 89],
  ];
  const west = [
    [-180, 89],
    [-180, 90],
    [-179, 89],
    [-180, 89],
  ];
  const d = [[[east], [west]]];
  expect(trace(graph(d))).toEqual(d);
  expect(() => checkGraph(graph(d), d)).not.toThrow();
  for (const [axis, value] of [
    [0, -180],
    [1, 89.999],
  ]) {
    const bad = structuredClone(graph(d));
    bad.arcs[0][1][axis] = value;
    expect(() => checkGraph(bad, d)).toThrow();
  }
});
it("uses an independent detailed land mask for every probe, including tile seams and missing fills", () => {
  const atlas: CoastAtlas = { overview: Array(648).fill(0), detail: [] };
  atlas.overview[342] = 1;
  const probes = [
    { x: 0, y: 0, owner: "a" },
    { x: -0.01, y: 0, owner: null },
    { x: 0.01, y: 0, owner: null },
  ];
  expect(
    maskErrors(probes, ["a", null, null], (x, y) => isLand(atlas, x, y)),
  ).toEqual([]);
  expect(
    maskErrors(probes, [null, "a", "a"], (x, y) => isLand(atlas, x, y)),
  ).toEqual([0, 1, 2]);
});
import { probeScreen } from "../scripts/boundaries/screen";
it("compares projected pixels and pick IDs to independent expected owners on both sides of a tile seam", () => {
  const image = { width: 5, height: 5, data: Buffer.alloc(100) };
  image.data.set([132, 165, 215, 255], 48);
  const camera = {
    lat: 40,
    lng: 5,
    altitude: 0.08,
    width: 5,
    height: 5,
    fov: 50,
    zoom: 1,
    offsetX: 0,
    offsetY: 0,
  };
  const sample = {
    x: 5,
    y: 40,
    owner: "one",
    rgb: [132, 165, 215],
    picked: "one",
  };
  expect(probeScreen(image, camera, [sample], () => true)).toEqual([]);
  for (const p of [
    { ...sample, rgb: [NaN, 165, 215] },
    { ...sample, picked: null },
    { ...sample, rgb: [1, 2, 3] },
    { ...sample, x: -175 },
  ])
    expect(probeScreen(image, camera, [p], () => true)).toEqual([0]);
  expect(probeScreen(image, camera, [sample], () => false)).toEqual([0]);
  expect(() => probeScreen(image, camera, [], () => true)).toThrow();
});
import anatolia from "../data-src/anatolian-peninsula.json";
import {
  control,
  observations,
  ringChange,
} from "../scripts/boundaries/control";
it("rejects omitted picks, absent pixels, a shifted seam and invalid swatches", () => {
  const land = (x: number, y: number) => y > 44.2;
  expect(control(observations, land)).toEqual([]);
  expect(() => control(observations.slice(1), land)).toThrow();
  expect(control(observations, (x, y) => land(x, y) && x !== 10)).toEqual([1]);
  expect(() => control(observations, land, new Uint8Array())).toThrow();
  expect(
    control(
      observations.map((o, i) => (i === 0 ? { ...o, picked: null } : o)),
      land,
    ),
  ).toEqual([0]);
});

it("accepts ring differences only from the approved recipe of that part", () => {
  type Props = Parameters<typeof ringChange>[0];
  const props = (id: string, row: number, from: number, to: number) =>
    ({ source: "cliopatria", id, row, from, to }) as Props;
  const yan = props("Q1534482", 1480, 387, 389);
  expect(ringChange(yan, [1, 1, 1], [1, 1, 1])).toBeNull();
  expect(ringChange(yan, [2, 1, 1], [2, 1])).toBe("later-yan-altai-387");
  expect(() => ringChange(yan, [2, 1, 1], [1, 1])).toThrow("Unexplained");
  expect(() => ringChange(yan, [2, 1, 1], [2])).toThrow("Unexplained");
  const franks = props("Q46370", 3046, 860, 865);
  const eight = Array(8).fill(1);
  expect(ringChange(franks, eight, eight.slice(4))).toBe(
    "west-franks-iceland-860",
  );
  expect(() => ringChange(franks, eight, eight.slice(3))).toThrow();
  const rule = anatolia.rules[0];
  const [row, at] = Object.entries(rule.parts)[0];
  const empire = props(rule.owner, Number(row), rule.start, rule.end);
  const source: number[] = Array(at + 2).fill(1);
  const grow = (part: number, by: number) =>
    source.map((n, i) => (i === part ? n + by : n));
  expect(ringChange(empire, source, grow(at, 1))).toBe(rule.id);
  expect(() => ringChange(empire, source, grow(at, 2))).toThrow();
  expect(() => ringChange(empire, source, grow(at + 1, 1))).toThrow();
  const other = { ...empire, id: "Q1" };
  expect(() => ringChange(other, source, grow(at, 1))).toThrow();
});
