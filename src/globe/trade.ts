import type { GlobeInstance } from "globe.gl";
import { geoDistance } from "d3-geo";
import type { Layers } from "../data/layers";
import { stops, visibleRoutes, type Route, type Stop } from "../data/trade";
import { routeLocations } from "../data/trade";
import type { Location } from "../data/geography";
import { surface } from "./surface";

export function setupTrade(
  container: HTMLElement,
  globe: GlobeInstance,
  onOpen: (item: Location) => void,
  back: () => void,
) {
  const legend = document.createElement("div");
  legend.className = "trade-legend";
  const marks = document.createElement("div");
  marks.className = "trade-marks";
  marks.setAttribute("aria-hidden", "true");
  container.append(marks, legend);
  const points = new Map<HTMLElement, { lat: number; lng: number }>();
  let previous = "";
  return (
    year: number,
    mode: Layers["routes"],
    focus?: Route,
    point?: Stop,
  ) => {
    const key = [year, mode, focus?.id, point?.id].join("/");
    if (key !== previous) {
      previous = key;
      legend.replaceChildren();
      marks.replaceChildren();
      points.clear();
      const routes = visibleRoutes(year, mode, focus);
      legend.hidden = routes.length === 0 && !focus;
      for (const { route, segments } of routes) {
        const line = document.createElement("button");
        line.onclick = () =>
          onOpen(routeLocations.find((item) => item.id === route.id)!);
        const land = segments[0].mode === "land";
        line.textContent = route.ko + " · " + (land ? "육로" : "해로") + " ›";
        if (
          point &&
          route === focus &&
          segments.some((s) => s.stops.includes(point.id))
        )
          line.textContent = route.ko + " · " + point.ko + " ›";
        const note = document.createElement("small");
        note.textContent =
          segments[0].evidence === "corridor"
            ? "● 경유지(대략) · ＋ 겹친 지점"
            : "■ 출항지　□ 목적지 · 항로 미상";
        line.append(note);
        legend.append(line);
        const shown = new Set<string>();
        for (const segment of segments)
          for (const [index, id] of segment.stops.entries()) {
            if (shown.has(id)) continue;
            shown.add(id);
            const mark = document.createElement("span");
            mark.className =
              segment.mode === "land"
                ? "via"
                : index === 0
                  ? "depart"
                  : "intended";
            if (id === point?.id && route === focus)
              mark.classList.add("selected-stop");
            points.set(mark, stops.get(id)!);
            marks.append(mark);
          }
      }
      if (focus) {
        const restore = document.createElement("button");
        restore.textContent = "↶ 원래 지도로";
        restore.onclick = back;
        legend.append(restore);
      }
    }
    if (!points.size) return;
    const { lat, lng, altitude } = globe.pointOfView();
    const placed: { x: number; y: number; mark: HTMLElement }[] = [];
    for (const [mark, point] of [...points].sort(
      ([a], [b]) =>
        Number(b.classList.contains("selected-stop")) -
        Number(a.classList.contains("selected-stop")),
    )) {
      mark.hidden =
        geoDistance([lng, lat], [point.lng, point.lat]) >
        Math.acos(1 / (1 + altitude));
      if (mark.hidden) continue;
      const { x, y } = globe.getScreenCoords(
        point.lat,
        point.lng,
        surface.path,
      );
      // Combine symbols at low zoom without displacing the underlying stops.
      mark.classList.remove("cluster");
      const near = placed.find(
        (other) => Math.hypot(other.x - x, other.y - y) < 9,
      );
      if (near) {
        near.mark.classList.add("cluster");
        mark.hidden = true;
        continue;
      }
      placed.push({ x, y, mark });
      mark.style.left = x + "px";
      mark.style.top = y + "px";
    }
  };
}
