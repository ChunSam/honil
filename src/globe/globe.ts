import { geoDistance } from "d3-geo";
import type { Position } from "geojson";
import { createRelief, shade } from "./relief";
import { fitsWholeCoast, isLand, shoreFit } from "./shore-fit";
import { displayBorders } from "./border-display";
import { storedFit } from "./stored-fit";
import { ownerAt } from "./places";
import { surface, capGeometry } from "./surface";
import { setupGeography } from "./geography";
import type { Location } from "../data/geography";
import {
  contextPaths,
  borderPaths,
  dashCount,
  exteriorBorders,
} from "./borders";
import type { HistoryEvent } from "../data/events";
import {
  formatCamera,
  parseCamera,
  changeCamera,
  eventCamera,
  featureCenter,
  viewportZoom,
} from "./camera";
import { setupCoast } from "./coast";
import type { CoastAtlas } from "./world-coast";
import Globe from "globe.gl";
import {
  Color,
  DoubleSide,
  PerspectiveCamera,
  Raycaster,
  Vector2,
  MeshBasicMaterial,
  MeshPhongMaterial,
} from "three";
import { displayName, type Names } from "../data/names";
import places from "../../data-src/places-ko.json";
import type { PolityFeature, SeaLabel } from "../data/loader";
import { polityColor } from "./colors";
import { setupZoom } from "./zoom";
import { createPolityReuse, materialKey } from "./reuse";

const fillColor = (key: string) =>
  key.startsWith("group:")
    ? "#9aabb3"
    : polityColor(key.startsWith("kushan:") ? "Q25979" : key);
const landColor = "#b4b8a3";

function borderColor(p: PolityFeature["properties"]) {
  return import.meta.env.DEV && p.source === "overlay" && !p.reviewed
    ? "#ffce79"
    : "#172b40";
}

type Place = (typeof places)[number];
function geographicLabel(data: object, onPlace: (place: Place) => void) {
  const label = data as SeaLabel | Place | HistoryEvent;
  if ("country_ko" in label) {
    // The island is too small to hit on the map, so its label is the target.
    const button = document.createElement("button");
    button.type = "button";
    button.className = "place-label";
    button.textContent = label.ko;
    button.setAttribute("aria-label", `${label.country_ko} ${label.ko}`);
    button.addEventListener("click", () => onPlace(label));
    return button;
  }
  const element = document.createElement("span");
  if ("title_ko" in label) {
    element.className = "event-pin";
    const title = document.createElement("span");
    title.textContent = label.title_ko;
    element.append(title);
    return element;
  }
  element.textContent = label.ko;
  element.className = "sea-label";
  element.dataset.rank = String(label.rank);
  return element;
}

export function createGlobe(
  container: HTMLElement,
  land: CoastAtlas,
  names: Names,
  onSelect: (feature: PolityFeature | null) => void,
  onCamera: (camera: string) => void,
  onOpen: (item: Location) => void,
) {
  const reuse = createPolityReuse();
  let displayed = new Map<PolityFeature["geometry"], PolityFeature>();
  let originals = new Map<PolityFeature, PolityFeature>();
  const landCap = new MeshBasicMaterial({ color: landColor, side: DoubleSide });
  const caps = new Map<string, MeshBasicMaterial>();
  const white = new Color("white");
  let exteriors = exteriorBorders([]);
  let previousOverlays: PolityFeature[] = [];
  let hovered: string | undefined;
  let selected: string | undefined;

  // Update only the affected materials, leaving globe.gl's polygon meshes intact.
  function paint(id?: string) {
    if (!id) return;
    const strength = (id === selected ? 0.35 : 0) + (id === hovered ? 0.25 : 0);
    caps.get(id)?.color.set(fillColor(id)).lerp(white, strength);
  }

  let paths: ReturnType<typeof contextPaths> = [];
  let context: PolityFeature[] = [];
  let rivers: typeof paths = [];
  let outlines: typeof paths = [];
  function drawPaths() {
    globe.pathsData([
      ...rivers,
      ...paths,
      ...contextPaths(context),
      ...outlines,
    ]);
  }
  function highlight(row?: PolityFeature["properties"], pathsChanged = false) {
    const previous = selected;
    selected = row && materialKey(row);
    paint(previous);
    paint(selected);
    const parents = row?.parents ?? [];
    if (
      pathsChanged ||
      parents.length !== context.length ||
      parents.some((f, i) => f !== context[i])
    ) {
      context = parents;
      drawPaths();
    }
  }
  function select(feature: PolityFeature | null) {
    geography.clear();
    highlight(feature?.properties);
    onSelect(feature);
  }

  let shownSeas: SeaLabel[] = [];
  let pin: HistoryEvent | null = null;
  let labels: object[] = [...places];
  const globe = new Globe(container, { animateIn: false })
    .backgroundColor("#070f1d")
    .globeMaterial(new MeshPhongMaterial({ color: "#1b5076", shininess: 8 }))
    .atmosphereColor("#80cfff")
    .atmosphereAltitude(0.13)
    // Static labels use three-globe's built-in far-side culling.
    .htmlAltitude(surface.path)
    .htmlElement((data) =>
      geographicLabel(data, ({ inside }) => {
        const shown = ownerAt([...originals.keys()], inside);
        if (shown) select(originals.get(shown)!);
      }),
    )
    .htmlTransitionDuration(0)
    .htmlElementsData(labels)
    .enablePointerInteraction(true)
    // A stroke's hit radius can swallow narrow residuals. Pick the caps.
    .lineHoverPrecision(0)
    .pointerEventsFilter((_, data) => !data || !("points" in data))
    .polygonLabel((d) => {
      const label = document.createElement("span");
      const { id, name, relabel } = (d as PolityFeature).properties;
      label.textContent = relabel ? name : displayName(id, name, names);
      return label;
    })
    .onPolygonHover((d) => {
      container.style.cursor = d ? "pointer" : "";
      const previous = hovered;
      hovered = d ? materialKey((d as PolityFeature).properties) : undefined;
      paint(previous);
      paint(hovered);
    })
    // @ts-expect-error globe.gl types coordinates as flat even for polygons.
    .polygonGeoJsonGeometry((d) => {
      const geometry = (d as PolityFeature).geometry;
      return capGeometry(geometry);
    })
    .polygonCapCurvatureResolution(1)
    .polygonAltitude((d) =>
      (d as PolityFeature).properties.source === "overlay" ||
      exteriors.has(d as PolityFeature)
        ? surface.overlay
        : surface.polity,
    )
    .polygonCapMaterial((d) =>
      caps.get(materialKey((d as PolityFeature).properties))!,
    )
    // Vertical walls project through coastal water at grazing angles.
    .polygonSideColor(() => "")
    .polygonStrokeColor((d) => {
      if (exteriors.has(d as PolityFeature)) return null;
      const p = (d as PolityFeature).properties;
      if (
        p.baseSegments ||
        p.group ||
        p.confidence === 1 ||
        p.unsupportedSegments?.length
      )
        return null;
      return borderColor(p);
    })
    .polygonsTransitionDuration(0)
    .pathPoints("points")
    .pathPointLng((point) => point[0])
    .pathPointLat((point) => point[1])
    .pathPointAlt(surface.path)
    .pathResolution(0.25)
    .pathColor("color")
    .pathStroke("stroke")
    .pathDashLength("dash")
    .pathDashGap("gap")
    .pathDashAnimateTime(0)
    .pathTransitionDuration(0);

  // globe.gl clicks use the last throttled hover hit, which can precede a quick tap.
  // Cast at release coordinates and stop at the sphere to exclude the far side.
  const ray = new Raycaster();
  ray.params.Line.threshold = 0;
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
      if (group.__globeObjType === "polygon" && group.__data) {
        select(originals.get(group.__data.data) ?? group.__data.data);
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

  const terrain = createRelief(
    () => [landCap, ...caps.values()],
    (value) => {
      const status = document.querySelector<HTMLElement>(".terrain-status")!;
      status.textContent =
        value === "failed"
          ? "음영을 불러오지 못해 기본 지도를 표시합니다."
          : value === "loading"
            ? "불러오는 중…"
            : "";
    },
    globe.renderer().capabilities.maxTextureSize >= 512,
  );
  const updateCoast = setupCoast(globe, land, landCap);
  const geography = setupGeography(
    container,
    globe,
    updateCoast,
    (next) => {
      rivers = next;
      drawPaths();
    },
    onOpen,
  );
  function resize() {
    const { clientWidth: width, clientHeight: height } = container;
    if (!width || !height) return;
    globe.width(width).height(height);
    const camera = globe.camera();
    if (camera instanceof PerspectiveCamera) {
      // The closest permitted camera is eight scene units above the surface.
      // A farther near plane keeps the thin layers distinct at world scale.
      camera.near = 2;
      camera.zoom = viewportZoom(width, height);
      camera.updateProjectionMatrix();
      geography.update();
    }
  }
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(container);
  setupZoom(
    globe,
    new URLSearchParams(location.search).get("camera"),
    (camera) => {
      geography.update();
      onCamera(camera);
    },
  );

  function flyTo(
    location: { lat: number; lng: number },
    instant = false,
    altitude = globe.pointOfView().altitude,
  ) {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    globe.pointOfView(
      eventCamera(location, altitude),
      instant || reduced.matches ? 0 : 650,
    );
  }

  return {
    camera: () => formatCamera(globe.pointOfView()),
    move(raw: string | null) {
      const target = parseCamera(raw);
      if (target && formatCamera(globe.pointOfView()) !== raw)
        globe.pointOfView(target, 0);
    },
    dispose() {
      observer.disconnect();
      geography.dispose();
      updateCoast.dispose();
      void terrain.set(false);
      const renderer = globe.renderer();
      globe.controls().dispose();
      globe._destructor();
      renderer.dispose();
      renderer.forceContextLoss();
      container.replaceChildren();
    },
    geography,
    terrain,
    setSeas(seas: SeaLabel[]) {
      if (seas === shownSeas || (!seas.length && !shownSeas.length)) return;
      shownSeas = seas;
      labels = [...seas, ...places];
      globe.htmlElementsData(pin ? [...labels, pin] : labels);
    },
    pinEvent(event: HistoryEvent | null, fly = true, instant = false) {
      pin = event;
      globe.htmlElementsData(event ? [...labels, event] : labels);
      geography.update();
      if (!event || !fly) return;
      geography.clear();
      flyTo(event, instant);
    },
    clearSelection: () => select(null),
    // Bring a changed border into view. Stay still while it can be compared.
    reveal(points: Position[]) {
      const view = globe.pointOfView();
      const horizon = Math.acos(1 / (1 + view.altitude));
      const target = changeCamera(points, view, ({ lat, lng }) => {
        if (geoDistance([lng, lat], [view.lng, view.lat]) > horizon)
          return false;
        const { x, y } = globe.getScreenCoords(lat, lng, 0);
        return x >= 0 && y >= 0 && x <= globe.width() && y <= globe.height();
      });
      if (target) flyTo(target, false, target.altitude);
    },
    selectPolity(feature: PolityFeature) {
      flyTo(featureCenter(feature.geometry));
      select(feature);
    },
    outline(rows: PolityFeature[]) {
      outlines = rows.flatMap((raw) => {
        const f = displayed.get(raw.geometry) ?? raw;
        const styled = borderPaths(f);
        if (!styled.length) return contextPaths([f]);
        return styled.map(({ points, dashed }) => ({
          points,
          color: "#fff4bd",
          stroke: 2,
          dash: dashed ? 0.6 / dashCount(points) : 1,
          gap: dashed ? 0.4 / dashCount(points) : 0,
        }));
      });
      drawPaths();
    },
    setPolities(
      polities: PolityFeature[],
      year: number,
      selection?: PolityFeature["properties"],
      peninsula: "current" | "baseline" | "preEurope500" = "current",
    ) {
      const rounded = displayBorders(polities);
      const stored =
        peninsula === "current" ? storedFit(polities, rounded, year) : null;
      const features = reuse(
        stored?.features ??
          shoreFit(
            rounded,
            (x, y) => isLand(land, x, y),
            fitsWholeCoast(year) || import.meta.env.VITE_BOUNDARY_PILOT === "1",
            peninsula,
            year,
          ),
      );
      displayed = new Map(polities.map((f, i) => [f.geometry, features[i]]));
      originals = new Map(features.map((f, i) => [f, polities[i]]));
      const ids = new Set(features.map((f) => materialKey(f.properties)));
      for (const [id, material] of caps) {
        if (!ids.has(id)) {
          material.dispose();
          caps.delete(id);
        }
      }
      for (const id of ids) {
        if (caps.has(id)) continue;
        const material = new MeshBasicMaterial({ side: DoubleSide });
        if (terrain.texture()) shade(material, terrain.texture());
        caps.set(id, material);
        paint(id);
      }
      exteriors = stored
        ? new Map(
            [...stored.exteriors].map(([i, lines]) => [features[i], lines]),
          )
        : exteriorBorders(features);
      globe.polygonsData(features);
      // Mesh reuse also gives unchanged overlays stable identities across epochs.
      const overlays = features.filter(
        (f) =>
          f.properties.baseSegments ||
          f.properties.source === "overlay" ||
          exteriors.has(f),
      );
      if (
        overlays.length === previousOverlays.length &&
        overlays.every((f, i) => f === previousOverlays[i])
      )
        return highlight(selection);
      previousOverlays = overlays;
      paths = overlays.flatMap((f) => {
        const color = borderColor(f.properties);
        return (exteriors.get(f) ?? borderPaths(f)).map(
          ({ points, dashed }) => {
            const count = dashed ? dashCount(points) : 1;
            return {
              points,
              color,
              stroke: dashed ? 2 : 1,
              dash: 0.6 / count,
              gap: dashed ? 0.4 / count : 0,
            };
          },
        );
      });
      highlight(selection, true);
    },
  };
}
