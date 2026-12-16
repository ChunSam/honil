import { afterEach, expect, test, vi } from "vitest";
import {
  loadNames,
  loadExtras,
  loadEpoch,
  loadEpochs,
  toPolities,
  type PolityTopology,
} from "../src/data/loader";

const properties = {
  id: "Q1",
  name: "Example",
  from: -10,
  to: 5,
  polityFrom: -10,
  polityTo: 5,
  wikidata: "Q1",
  wikipedia: "",
};
const topology: PolityTopology = {
  type: "Topology",
  arcs: [
    [
      [0, 0],
      [0, 1],
      [1, 1],
      [0, 0],
    ],
  ],
  objects: {
    polities: {
      type: "GeometryCollection",
      geometries: [{ type: "Polygon", arcs: [[0]], properties }],
    },
  },
};

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

test("decodes the polities layer without changing the topology", () => {
  const original = structuredClone(topology);
  expect(toPolities(topology)).toEqual([
    {
      type: "Feature",
      properties: { ...properties, source: "cliopatria", reviewed: true },
      geometry: { type: "Polygon", coordinates: topology.arcs },
    },
  ]);
  expect(topology).toEqual(original);
});

test("loads the index and each epoch once under the Vite base, including concurrent requests", async () => {
  vi.stubEnv("BASE_URL", "/honil/");
  const epochs = [
    { start: -10, end: 0, file: "-10.topojson" },
    { start: 1, end: 5, file: "1.topojson" },
  ];
  const fetch = vi
    .fn()
    .mockResolvedValueOnce(Response.json(epochs))
    .mockImplementation(() => Promise.resolve(Response.json(topology)));
  vi.stubGlobal("fetch", fetch);
  const index = await loadEpochs();
  expect(await loadEpochs()).toEqual(epochs);
  for (const epoch of index) {
    const [a, b] = await Promise.all([loadEpoch(epoch), loadEpoch(epoch)]);
    expect(a).toEqual(toPolities(topology));
    expect(b).toBe(a);
    expect(await loadEpoch(epoch)).toBe(a);
  }
  expect(fetch.mock.calls).toEqual(
    ["epochs.json", "-10.topojson", "1.topojson"].map((file) => [
      `/honil/data/base/${file}`,
    ]),
  );
});

test("a failed epoch can be retried", async () => {
  const epoch = { start: 6, end: 7, file: "6.topojson" };
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockResolvedValueOnce(new Response(null, { status: 404 }))
      .mockResolvedValueOnce(Response.json(topology)),
  );
  await expect(loadEpoch(epoch)).rejects.toThrow("404");
  expect(await loadEpoch(epoch)).toEqual(toPolities(topology));
});

test("loads Korean names once under the Vite base", async () => {
  vi.stubEnv("BASE_URL", "/honil/");
  const fetch = vi.fn().mockResolvedValue(Response.json({ Q1: "가" }));
  vi.stubGlobal("fetch", fetch);
  expect(await Promise.all([loadNames(), loadNames()])).toEqual([
    { Q1: "가" },
    { Q1: "가" },
  ]);
  expect(fetch.mock.calls).toEqual([["/honil/data/names/ko.json"]]);
});

test("optional data failures leave other layers available and preserve unknown theory choices", async () => {
  const seas = [{ key: "east", ko: "동해", rank: 1, lat: 38, lng: 131 }];
  vi.stubGlobal("fetch", async (url: string) => {
    if (url.endsWith("seas.json")) return Response.json(seas);
    if (url.endsWith("theories.json"))
      return new Response(null, { status: 503 });
    if (url.endsWith("events.json")) return new Response("invalid JSON");
    return Response.json({});
  });
  const failed = vi.fn();
  const result = await loadExtras(failed);
  expect(result).toEqual({ seas, theories: null, events: null, overlays: [] });
  expect(failed).toHaveBeenCalledTimes(3);
});
test("malformed optional geography cannot reach the map", async () => {
  const { loadGeography } = await import("../src/data/loader");
  for (const rivers of [[{}], [null]]) {
    vi.stubGlobal("fetch", async () =>
      Response.json({ rivers, cities: [], dates: { names: [], roles: [] } }),
    );
    await expect(loadGeography()).rejects.toThrow();
  }
});
