import records from "../../data-src/trade.json" with { type: "json" };
import { landforms } from "./landforms.ts";
import { atYear } from "./geography.ts";

export type Segment = {
  id: string;
  branch: string;
  stops: [string, string];
  mode: "land" | "sea";
  periods: { from: number; to: number }[];
  precision: "sample" | "year";
  direction: "unknown" | "intended";
  evidence: "corridor" | "stops";
  source: string;
};
export type Route = Omit<(typeof records.routes)[number], "segments"> & {
  segments: Segment[];
};
export type Stop = (typeof records.stops)[number];
export type Trade = { stops: Stop[]; routes: Route[] };
export const trade = records as Trade;
export const stops = new Map<string, Stop>(
  [...trade.stops, ...landforms].map((s) => [s.id, s]),
);
export function activeSegments(segments: Segment[], year: number) {
  return segments.filter((s) => atYear(s.periods, year).length > 0);
}
export function validateTrade(data: Trade) {
  const ids = new Set<string>();
  function claim(id: string) {
    if (!id || ids.has(id)) throw Error("Invalid trade id " + id);
    ids.add(id);
  }
  function source(url: string) {
    if (new URL(url).protocol !== "https:") throw Error("Missing source");
  }
  for (const s of [...landforms, ...data.stops]) {
    claim(s.id);
    source(s.source);
    if (!s.ko || !s.note || !(Math.abs(s.lat) <= 90 && Math.abs(s.lng) <= 180))
      throw Error("Invalid stop");
  }
  const known = new Set(ids);
  for (const route of data.routes) {
    claim(route.id);
    source(route.source);
    if (!route.ko || !route.note || !route.dating || !route.segments.length)
      throw Error("Missing itinerary");
    const last = new Map<string, string>();
    for (const s of route.segments) {
      claim(s.id);
      source(s.source);
      const [a, b] = s.stops;
      if (
        !s.branch ||
        s.stops.length !== 2 ||
        !known.has(a) ||
        !known.has(b) ||
        a === b ||
        (last.has(s.branch) && last.get(s.branch) !== a)
      )
        throw Error("Unsupported join " + s.id);
      last.set(s.branch, b);
      if (
        !["land", "sea"].includes(s.mode) ||
        !["sample", "year"].includes(s.precision) ||
        !["unknown", "intended"].includes(s.direction) ||
        !["corridor", "stops"].includes(s.evidence) ||
        "geometry" in s
      )
        throw Error("Unsupported route evidence");
      for (const { from, to } of s.periods)
        if (
          !Number.isInteger(from) ||
          !Number.isInteger(to) ||
          !from ||
          !to ||
          from > to
        )
          throw Error("Invalid dates");
    }
  }
}

export function visibleRoutes(
  year: number,
  mode: import("./layers").Layers["routes"],
  focus?: Route,
) {
  return trade.routes.flatMap((route) => {
    const segments = activeSegments(route.segments, year).filter(
      (s) => route === focus || mode === "all" || mode === s.mode,
    );
    return segments.length ? [{ route, segments }] : [];
  });
}

export function periodLabel(segment: Segment) {
  return (
    segment.periods
      .map(({ from, to }) =>
        from === to ? from + "년" : from + "~" + to + "년",
      )
      .join(", ") + (segment.precision === "sample" ? " 자료" : "")
  );
}

export const routeLocations = trade.routes.map((route) => {
  const points = Array.from(
    new Set(route.segments.flatMap((s) => s.stops)),
  ).map((id) => stops.get(id)!);
  const summary = Array.from(
    new Set(
      route.segments.map(
        (s) => (s.mode === "land" ? "육로" : "해로") + " · " + periodLabel(s),
      ),
    ),
  ).join(" / ");
  return {
    ...route,
    lat: points.reduce((sum, s) => sum + s.lat, 0) / points.length,
    lng: points.reduce((sum, s) => sum + s.lng, 0) / points.length,
    rank: 1,
    aliases: [...route.aliases, ...points.map((s) => s.ko)],
    kind: "교역로 · " + summary,
  };
});

// Adjacent legs can share one explanation without implying a route across gaps.
export function itineraryGroups(route: Route) {
  const result: { first: Segment; ids: string[]; key: string }[] = [];
  for (const segment of route.segments) {
    const key = JSON.stringify([
      segment.branch,
      segment.periods,
      segment.precision,
      segment.mode,
      segment.evidence,
      segment.direction,
      segment.source,
    ]);
    const last = result.at(-1);
    if (last?.key === key && last.ids.at(-1) === segment.stops[0])
      last.ids.push(segment.stops[1]);
    else result.push({ first: segment, ids: [...segment.stops], key });
  }
  return result;
}
