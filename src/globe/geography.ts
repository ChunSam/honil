import { routeLocations, trade, type Route, type Stop } from "../data/trade";
import { setupTrade } from "./trade";
import { zonesAt } from "../data/small-zones";
import { landforms } from "../data/landforms";
import { surface } from "./surface";
import type { GlobeInstance } from "globe.gl";
import { geoDistance } from "d3-geo";
import {
  cityLabel,
  emptyGeography,
  type Geography,
  type Location,
} from "../data/geography";
import { defaults, visible, type Layers } from "../data/layers";
type Scale = "local" | "region" | "world";
type Box = Pick<DOMRect, "left" | "right" | "top" | "bottom">;
export function intersects(a: Box, b: Box) {
  return (
    a.left < b.right + 4 &&
    a.right + 4 > b.left &&
    a.top < b.bottom + 4 &&
    a.bottom + 4 > b.top
  );
}
export function scaleAt(
  altitude: number,
  width: number,
  height: number,
  previous: Scale,
): Scale {
  const distance =
    altitude / Math.min(1, Math.max(0.45, Math.min(width, height) / 600));
  if (distance < (previous === "local" ? 0.27 : 0.24)) return "local";
  return distance < (previous === "world" ? 0.85 : 0.95) ? "region" : "world";
}
// Towns can lie closer together than their labels at any zoom. Move the later
// label to the side where its town lies.
export function shifts(
  lat: number,
  box: Box,
  placed: { box: Box; lat: number }[],
) {
  const beside = placed.find((p) => intersects(p.box, box));
  if (!beside) return [0];
  const side = lat < beside.lat ? 1 : -1;
  return [0, 48, 96, -48, -96].map((d) => d * side);
}
type Stroke = {
  points: number[][];
  color: string;
  stroke: number;
  dash: number;
  gap: number;
};
export function setupGeography(
  container: HTMLElement,
  globe: GlobeInstance,
  updateCoast: () => void,
  draw: (paths: Stroke[]) => void,
  onOpen: (item: Location) => void,
) {
  let preview:
    | {
        route: Route;
        point?: Stop;
        camera: { lat: number; lng: number; altitude: number };
        restore: () => void;
      }
    | undefined;
  function back() {
    if (!preview) return;
    const { camera, restore } = preview;
    preview = undefined;
    restore();
    globe.pointOfView(camera, 0);
    clear();
    container.focus();
  }
  const drawTrade = setupTrade(container, globe, onOpen, back);
  let settings: Layers = defaults;
  let data: Geography = emptyGeography;
  let year = 1;
  let target: Location | undefined;
  let focus = false;
  let scale: Scale = "world";
  // Redraw paths only when segment visibility or simplification changes.
  let previous = "none";
  const buttons = new Map<Location, HTMLButtonElement>();
  function render() {
    updateCoast();
    drawTrade(year, settings.routes, preview?.route, preview?.point);
    const { altitude, lat, lng } = globe.pointOfView();
    const view = container.getBoundingClientRect();
    scale = scaleAt(altitude, view.width, view.height, scale);
    const local = scale === "local";
    const rivers = visible(settings.rivers, scale !== "world")
      ? data.rivers
      : data.rivers.filter((r) => r === target);
    const key = rivers.length
      ? (local ? "full" : "simple") + rivers.map((r) => r.id).join(",")
      : "none";
    if (key !== previous) {
      previous = key;
      draw(
        rivers.flatMap((r) =>
          [...(local ? r.lines : r.simple), ...(r.estuary?.links ?? [])].map(
            (points) => ({
              points,
              color: "#2376ac",
              stroke: local ? 2 : 1.5,
              dash: 1,
              gap: 0,
            }),
          ),
        ),
      );
    }
    const candidates: {
      item: Location;
      text: string;
      priority: number;
      kind: string;
    }[] = [];
    for (const item of data.cities) {
      const { title, roles } = cityLabel(
        item,
        data.dates,
        year,
        settings.names,
      );
      const capital = roles.length > 0;
      if (
        item !== target &&
        (capital
          ? !visible(settings.capitals, scale !== "world")
          : settings.cities !== "on" || !local)
      )
        continue;
      candidates.push({
        item,
        text: (capital ? "★ " : "● ") + title,
        priority: capital ? 0 : item.rank,
        kind: capital ? "수도" : "도시",
      });
    }
    for (const item of landforms) {
      if (
        item !== target &&
        (settings.terrain !== "on" ||
          scale === "world" ||
          (!local && item.kind !== "산맥"))
      )
        continue;
      candidates.push({
        item,
        text: item.symbol + " " + item.ko,
        priority: item.rank,
        kind: item.kind,
      });
    }
    // Towns whose land is too small to draw, so they need no layer switch.
    if (scale !== "world")
      for (const item of zonesAt(year))
        candidates.push({
          item,
          text: "◆ " + item.ko,
          priority: 2,
          kind: "작은 구역",
        });
    for (const item of rivers)
      if (local || item === target)
        candidates.push({
          item,
          text: item.ko,
          priority: 3 + item.rank,
          kind: "",
        });
    // A searched item temporarily outranks ordinary layer choices.
    for (const row of candidates) if (row.item === target) row.priority = -1;
    const shown = new Set<Location>();
    const occupied: Box[] = [];
    const towns: { box: Box; lat: number }[] = [];
    if (candidates.length) {
      for (const node of document.querySelectorAll<HTMLElement>(
        ".trade-legend,.trade-marks span,.theory-context,.layers-open,.sidebar-toggle,.place-label,.sea-label,.event-pin,.event-pin span",
      )) {
        const rect = node.getBoundingClientRect();
        if (!rect.width || getComputedStyle(node).visibility === "hidden")
          continue;
        if (node.classList.contains("place-label"))
          occupied.push({
            left: rect.left - 16,
            right: rect.right + 16,
            top: rect.top,
            bottom: rect.bottom + 20,
          });
        else occupied.push(rect);
      }
    }
    for (const { item, text, kind } of candidates.sort(
      (a, b) => a.priority - b.priority,
    )) {
      if (
        geoDistance([lng, lat], [item.lng, item.lat]) >
        Math.acos(1 / (1 + altitude))
      )
        continue;
      const { x, y } = globe.getScreenCoords(item.lat, item.lng, surface.path);
      if (x < 0 || y < 0 || x > view.width || y > view.height) continue;
      let button = buttons.get(item);
      if (!button) {
        button = document.createElement("button");
        button.className = "geo-marker";
        button.onclick = () => onOpen(item);
        buttons.set(item, button);
        container.append(button);
      }
      if (button.textContent !== text) {
        button.textContent = text;
        button.dataset.kind = kind;
        button.classList.toggle("capital", kind === "수도");
        button.setAttribute(
          "aria-label",
          kind ? kind + " " + text.slice(2) : text,
        );
      }
      button.hidden = false;
      button.style.left = x + "px";
      button.style.top = y + "px";
      button.classList.toggle("located", item === target);
      let rect = button.getBoundingClientRect();
      if (item === target && occupied.some((box) => intersects(box, rect))) {
        button.style.top = y + 40 + "px";
        rect = button.getBoundingClientRect();
      }
      const town = "zone" in item;
      if (town && item !== target)
        for (const shift of shifts(item.lat, rect, towns)) {
          button.style.top = y + shift + "px";
          rect = button.getBoundingClientRect();
          if (!occupied.some((box) => intersects(box, rect))) break;
        }
      if (
        rect.left < view.left ||
        rect.top < view.top ||
        rect.right > view.right ||
        rect.bottom > view.bottom ||
        occupied.some((box) => intersects(box, rect))
      )
        continue;
      occupied.push(rect);
      if (town) towns.push({ box: rect, lat: item.lat });
      shown.add(item);
      if (item === target && focus) {
        button.focus({ preventScroll: true });
        focus = false;
      }
    }
    for (const [item, button] of buttons) {
      button.hidden = !shown.has(item);
      if (button.hidden) button.classList.remove("located");
    }
  }
  let pending = false,
    disposed = false;
  function update() {
    if (pending || disposed) return;
    pending = true;
    requestAnimationFrame(() => {
      pending = false;
      if (!disposed) render();
    });
  }
  const changes = new MutationObserver(update);
  // globe.gl can insert a pin on the frame after the camera stops.
  changes.observe(container, { childList: true, subtree: true });
  changes.observe(document.querySelector(".app")!, {
    attributes: true,
    attributeFilter: ["data-tab"],
  });
  changes.observe(document.querySelector(".theory-context")!, {
    attributes: true,
    subtree: true,
    childList: true,
  });
  function clear() {
    target = undefined;
    focus = false;
    update();
  }
  container.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && preview) {
      e.stopPropagation();
      back();
      return;
    }
    if (e.key === "Escape" && target) {
      e.stopPropagation();
      clear();
      container.focus();
    }
  });
  return {
    update,
    dispose() {
      disposed = true;
      changes.disconnect();
    },
    clear,
    visit(route: Route, restore: () => void, point?: Stop) {
      const actual = trade.routes.find((r) => r.id === route.id)!;
      preview = {
        route: actual,
        point,
        camera: preview?.camera ?? globe.pointOfView(),
        restore: preview?.restore ?? restore,
      };
      const center = point ?? routeLocations.find((r) => r.id === route.id)!;
      clear();
      globe.pointOfView(
        {
          lat: center.lat,
          lng: center.lng,
          altitude: !point && route.segments[0].mode === "sea" ? 0.32 : 0.08,
        },
        0,
      );
      container.focus();
    },
    locate(item: Location) {
      target = item;
      focus = true;
      globe.pointOfView({ lat: item.lat, lng: item.lng, altitude: 0.08 }, 0);
      update();
    },
    setYear(next: number) {
      year = next;
      update();
    },
    set(value: Geography, next: Layers) {
      data = value;
      if (next.routes !== settings.routes) preview = undefined;
      settings = next;
      clear();
    },
  };
}
