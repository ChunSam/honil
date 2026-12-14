import type { Feature } from "geojson";
import Globe from "globe.gl";
import { Color, MeshPhongMaterial } from "three";
import type { PolityFeature } from "../data/loader";
import { polityColor } from "./colors";
import { createPolityReuse } from "./reuse";

const landColor = "#b4b8a3";

export function createGlobe(container: HTMLElement, land: Feature[]) {
  const base = new Set<object>(land);
  const reuse = createPolityReuse();
  const globe = new Globe(container, { animateIn: false })
    .backgroundColor("#070f1d")
    .globeMaterial(new MeshPhongMaterial({ color: "#1b5076", shininess: 8 }))
    .atmosphereColor("#80cfff")
    .atmosphereAltitude(0.13)
    .enablePointerInteraction(false)
    .polygonCapCurvatureResolution(3)
    .polygonAltitude((d) => (base.has(d) ? 0.002 : 0.006))
    .polygonCapColor((d) =>
      base.has(d) ? landColor : polityColor((d as PolityFeature).properties.id),
    )
    .polygonSideColor((d) =>
      base.has(d)
        ? landColor
        : new Color(polityColor((d as PolityFeature).properties.id))
            .multiplyScalar(0.65)
            .getStyle(),
    )
    .polygonStrokeColor((d) => (base.has(d) ? null : "#172b40"))
    .polygonsTransitionDuration(0);

  function resize() {
    const { clientWidth: width, clientHeight: height } = container;
    globe.width(width).height(height);
  }
  resize();
  window.addEventListener("resize", resize);
  globe.pointOfView({ lat: 35, lng: 112, altitude: 2.1 });

  return {
    setPolities(polities: PolityFeature[]) {
      const features = reuse(polities);
      globe.polygonsData([...land, ...features]);
    },
  };
}
