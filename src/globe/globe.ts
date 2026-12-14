import { parseCamera } from "./camera";
import type { Feature } from "geojson";
import Globe from "globe.gl";
import {
  Color,
  DoubleSide,
  Raycaster,
  Vector2,
  MeshBasicMaterial,
  MeshPhongMaterial,
} from "three";
import { displayName, type Names } from "../data/names";
import places from "../../data-src/places-ko.json";
import type { PolityFeature, SeaLabel } from "../data/loader";
import { polityColor } from "./colors";
import { createPolityReuse } from "./reuse";

const landColor = "#b4b8a3";

function geographicLabel(data: object) {
  const label = data as SeaLabel | (typeof places)[number];
  const element = document.createElement("span");
  element.textContent = label.ko;
  if ("rank" in label) {
    element.className = "sea-label";
    element.dataset.rank = String(label.rank);
  } else {
    element.className = "place-label";
    element.setAttribute("role", "img");
    element.setAttribute("aria-label", `${label.country_ko} ${label.ko}`);
  }
  return element;
}

export function createGlobe(
  container: HTMLElement,
  land: Feature[],
  names: Names,
  seas: SeaLabel[],
  onSelect: (feature: PolityFeature | null) => void,
) {
  const base = new Set<object>(land);
  const reuse = createPolityReuse();
  const landCap = new MeshBasicMaterial({ color: landColor, side: DoubleSide });
  const caps = new Map<string, MeshBasicMaterial>();
  const white = new Color("white");
  let hovered: string | undefined;
  let selected: string | undefined;

  // Update only the affected materials, leaving globe.gl's polygon meshes intact.
  function paint(id?: string) {
    if (!id) return;
    const strength = (id === selected ? 0.35 : 0) + (id === hovered ? 0.25 : 0);
    caps.get(id)?.color.set(polityColor(id)).lerp(white, strength);
  }

  function select(feature: PolityFeature | null) {
    const previous = selected;
    selected = feature?.properties.id;
    paint(previous);
    paint(selected);
    onSelect(feature);
  }

  const globe = new Globe(container, { animateIn: false })
    .backgroundColor("#070f1d")
    .globeMaterial(new MeshPhongMaterial({ color: "#1b5076", shininess: 8 }))
    .atmosphereColor("#80cfff")
    .atmosphereAltitude(0.13)
    // Static labels use three-globe's built-in far-side culling.
    .htmlElement(geographicLabel)
    .htmlTransitionDuration(0)
    .htmlElementsData([...seas, ...places])
    .enablePointerInteraction(true)
    .pointerEventsFilter((_, data) => !data || !base.has(data))
    .polygonLabel((d) => {
      const label = document.createElement("span");
      const { id, name } = (d as PolityFeature).properties;
      label.textContent = displayName(id, name, names);
      return label;
    })
    .onPolygonHover((d) => {
      container.style.cursor = d ? "pointer" : "";
      const previous = hovered;
      hovered = (d as PolityFeature | null)?.properties.id;
      paint(previous);
      paint(hovered);
    })
    .polygonCapCurvatureResolution(3)
    .polygonAltitude((d) =>
      base.has(d)
        ? 0.002
        : (d as PolityFeature).properties.source === "overlay"
          ? 0.009
          : 0.006,
    )
    .polygonCapMaterial((d) =>
      base.has(d) ? landCap : caps.get((d as PolityFeature).properties.id)!,
    )
    .polygonSideColor((d) =>
      base.has(d)
        ? landColor
        : new Color(polityColor((d as PolityFeature).properties.id))
            .multiplyScalar(0.65)
            .getStyle(),
    )
    .polygonStrokeColor((d) => {
      if (base.has(d)) return null;
      const p = (d as PolityFeature).properties;
      return import.meta.env.DEV && p.source === "overlay" && !p.reviewed
        ? "#ffce79"
        : "#172b40";
    })
    .polygonsTransitionDuration(0);

  // globe.gl clicks use the last throttled hover hit, which can precede a quick tap.
  // Cast at release coordinates and stop at the sphere to exclude the far side.
  const ray = new Raycaster();
  const canvas = globe.renderer().domElement;
  let press: PointerEvent | null = null;
  canvas.addEventListener("pointerdown", (event) => {
    press = event.isPrimary && event.button === 0 ? event : null;
  });
  canvas.addEventListener("pointermove", (event) => {
    if (
      press &&
      Math.hypot(event.clientX - press.clientX, event.clientY - press.clientY) >
        5
    )
      press = null;
  });
  canvas.addEventListener("pointercancel", () => {
    press = null;
  });
  // Handle click after the synthetic mouse events from a tap so panel focus sticks.
  canvas.addEventListener("click", (event) => {
    if (!press) return;
    press = null;
    const rect = canvas.getBoundingClientRect();
    ray.setFromCamera(
      new Vector2(
        (2 * (event.clientX - rect.left)) / rect.width - 1,
        1 - (2 * (event.clientY - rect.top)) / rect.height,
      ),
      globe.camera(),
    );
    for (const { object } of ray.intersectObjects(globe.scene().children)) {
      // three-globe binds the source polygon to the parent of both cap and stroke.
      const group = object.parent as {
        __globeObjType?: string;
        __data?: { data: PolityFeature };
      };
      if (
        group.__globeObjType === "polygon" &&
        group.__data &&
        !base.has(group.__data.data)
      ) {
        select(group.__data.data);
        return;
      }
      if (
        group.__globeObjType === "globe" ||
        ("material" in object && object.material === globe.globeMaterial())
      )
        break;
    }
    select(null);
  });

  function resize() {
    const { clientWidth: width, clientHeight: height } = container;
    globe.width(width).height(height);
  }
  resize();
  window.addEventListener("resize", resize);
  globe.pointOfView(
    parseCamera(new URLSearchParams(location.search).get("camera")) ?? {
      lat: 35,
      lng: 112,
      altitude: 2.1,
    },
  );

  return {
    clearSelection: () => select(null),
    setPolities(polities: PolityFeature[]) {
      const features = reuse(polities);
      const ids = new Set(features.map((f) => f.properties.id));
      for (const [id, material] of caps) {
        if (!ids.has(id)) {
          material.dispose();
          caps.delete(id);
        }
      }
      for (const id of ids) {
        if (caps.has(id)) continue;
        caps.set(id, new MeshBasicMaterial({ side: DoubleSide }));
        paint(id);
      }
      globe.polygonsData([...land, ...features]);
    },
  };
}
