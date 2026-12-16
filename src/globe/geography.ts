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
    if (candidates.length) {
      for (const node of document.querySelectorAll<HTMLElement>(
        ".theory-context,.layers-open,.sidebar-toggle,.place-label,.sea-label,.event-pin,.event-pin span",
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
      if (
        rect.left < view.left ||
        rect.top < view.top ||
        rect.right > view.right ||
        rect.bottom > view.bottom ||
        occupied.some((box) => intersects(box, rect))
      )
        continue;
      occupied.push(rect);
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
  let pending = false;
  function update() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {
      pending = false;
      render();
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
    if (e.key === "Escape" && target) {
      e.stopPropagation();
      clear();
      container.focus();
    }
  });
  return {
    update,
    clear,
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
      settings = next;
      clear();
    },
  };
}
