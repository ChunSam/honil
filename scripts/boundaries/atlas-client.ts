import { america1000Masks } from "./america-1000-camera.ts";
import { africa1000Masks } from "./africa-1000-camera.ts";
import { beforeEurope1000 } from "./europe-1000-camera.ts";
import { beforeWest1000 } from "./west-1000-camera.ts";
import { packFrames, type CaptureFrame } from "./atlas-packet.ts";
import { beforeEurope500 } from "./europe-500-camera.ts";
import { runCapture, frameDelay } from "./atlas-load.ts";
import { beforeWest500 } from "./west-500-camera.ts";
import {
  withoutSouth500,
  withoutSea500,
  withoutMedievalNodes,
} from "../../src/data/display-cuts.ts";
import { beforeEuropeCE } from "./europe-ce-camera.ts";
import { beforeLanka, beforeWestCE } from "../../src/data/roman-islands.ts";
import { beforeCentralCE } from "./central-ce-camera.ts";
import { beforeSouthCE } from "./south-ce-camera.ts";
import { beforeSeaCE } from "./sea-ce-camera.ts";
import { beforeEastCE } from "./east-ce-camera.ts";
import {
  beforeGozo,
  beforeMalta,
  beforeEastern,
  romanNotes,
} from "../../src/data/roman-islands";
import { preWestFills } from "./west-camera";
import { beforeCentral } from "./central-camera";
import { assertCameraAxis } from "./axis";
import { createGlobe } from "../../src/globe/globe";
import { loadLand, loadNames, toPolities } from "../../src/data/loader";
import { beforeSouth } from "./before-south";
import { mergeYear, runtimeOverlays } from "../../src/data/merge";
import type { GlobeInstance } from "globe.gl";
type Batch = {
  v: number;
  file: string;
  choices: string[];
  start: number;
  changed: boolean;
  south?: boolean;
  central?: boolean;
  lossless?: boolean;
  gozo?: boolean;
  cozumel?: boolean;
  tunisia?: boolean;
  malta?: boolean;
  eastern?: boolean;
  europe500?: boolean;
  west500?: boolean;
  europeCE?: boolean;
  westCE?: boolean;
  centralCE?: boolean;
  southCE?: boolean;
  seaCE?: boolean;
  south500?: boolean;
  sea500?: boolean;
  east500?: boolean;
  eastCE?: boolean;
  roman?: boolean;
  west?: boolean;
  frames: number[][];
};
const button = document.querySelector("button")!,
  status = document.querySelector("output")!;
const json = async (path: string) => {
  const r = await fetch(path);
  if (!r.ok) throw Error(path);
  return r.json();
};
const tick = () =>
  new Promise<void>((done) => requestAnimationFrame(() => done()));
async function run(register: (dispose: () => void) => void) {
  const {
    saved,
    views,
    packets,
  }: { packets?: boolean; saved: string[]; views: Batch[] } =
    await json("/plan");
  const skip = new Set(saved);
  const land = await loadLand();
  const all = runtimeOverlays(
    (await json("/data/overlay/east-asia.geojson")).features,
    false,
  );
  const api = createGlobe(
    document.querySelector("main")!,
    land,
    await loadNames(),
    () => {},
    () => {},
    () => {},
  ) as ReturnType<typeof createGlobe> & {
    globe: GlobeInstance;
    updateCoast: (() => void) & { ready: () => boolean };
  };
  register(() => api.dispose());
  const { globe, updateCoast } = api;
  globe.enablePointerInteraction(false).onPolygonHover(() => {});
  const renderer = globe.renderer();
  renderer.setPixelRatio(1);
  const canvas = renderer.domElement;
  const total = views.reduce(
    (s, r) => s + r.frames.length * (r.changed ? 2 : 1),
    0,
  );
  let n = skip.size;
  let started = performance.now();
  const pending: CaptureFrame[] = [];
  async function flush() {
    if (!pending.length) return;
    const r = packets
      ? await fetch("/packet", {
          method: "POST",
          headers: { "Content-Type": "application/octet-stream" },
          body: packFrames(pending),
        })
      : await fetch("/frames/" + pending[0].key, {
          method: "POST",
          headers: {
            "Content-Type": pending[0].key.endsWith(".png")
              ? "image/png"
              : "image/jpeg",
          },
          body: new Uint8Array(pending[0].bytes),
        });
    if (!r.ok) throw Error("Save " + r.status);
    pending.length = 0;
  }
  let group = 0;
  for (const b of views)
    for (const mode of b.changed ? ["old", "new"] : ["new"]) {
      const key = (i: number) =>
        b.v + "-" + mode + "-" + i + (b.lossless ? ".png" : ".jpg");
      if (b.frames.every((_, i) => skip.has(key(i)))) continue;
      const base = toPolities(await json("/data/base/" + b.file));
      const before = mode === "old";
      const fills =
        before && (b.tunisia || b.cozumel)
          ? beforeEastern(
              mergeYear(base, all, b.start, new Set(b.choices)),
              b.cozumel
                ? america1000Masks
                : b.start >= 1000
                  ? africa1000Masks
                  : b.malta
                    ? [880, 3281, 878, 1787, 3280]
                    : [878, 1787, 3280],
            )
          : before && b.europe500
            ? (b.start >= 1000 ? beforeEurope1000 : beforeEurope500)(
                mergeYear(base, all, b.start, new Set(b.choices)),
              )
            : before && b.west500
              ? (b.start >= 1000 ? beforeWest1000 : beforeWest500)(
                  mergeYear(base, all, b.start, new Set(b.choices)),
                )
              : before && b.europeCE
                ? beforeEuropeCE(
                    mergeYear(base, all, b.start, new Set(b.choices)),
                  )
                : before && b.westCE
                  ? beforeWestCE(
                      mergeYear(base, all, b.start, new Set(b.choices)),
                    )
                  : before && b.centralCE
                    ? beforeCentralCE(
                        mergeYear(base, all, b.start, new Set(b.choices)),
                      )
                    : before && b.southCE
                      ? beforeSouthCE(
                          mergeYear(base, all, b.start, new Set(b.choices)),
                        )
                      : before && b.seaCE
                        ? beforeSeaCE(
                            mergeYear(base, all, b.start, new Set(b.choices)),
                          )
                        : before && b.south500
                          ? withoutSouth500(
                              beforeLanka(
                                mergeYear(
                                  base,
                                  all,
                                  b.start,
                                  new Set(b.choices),
                                ),
                              ),
                            )
                          : before && b.sea500
                            ? withoutSea500(
                                beforeEastern(
                                  mergeYear(
                                    base,
                                    all,
                                    b.start,
                                    new Set(b.choices),
                                  ),
                                  [6797, 3891],
                                ),
                              )
                            : before && b.east500
                              ? withoutMedievalNodes(
                                  beforeEastern(
                                    mergeYear(
                                      base,
                                      all,
                                      b.start,
                                      new Set(b.choices),
                                    ),
                                  ),
                                )
                              : before && b.eastCE
                                ? beforeEastCE(
                                    mergeYear(
                                      base,
                                      all,
                                      b.start,
                                      new Set(b.choices),
                                    ),
                                  )
                                : before && b.gozo
                                  ? beforeGozo(
                                      mergeYear(
                                        base,
                                        all,
                                        b.start,
                                        new Set(b.choices),
                                      ),
                                    )
                                  : before && b.malta
                                    ? beforeMalta(
                                        mergeYear(
                                          base,
                                          all,
                                          b.start,
                                          new Set(b.choices),
                                        ),
                                      )
                                    : before && b.eastern
                                      ? beforeEastern(
                                          mergeYear(
                                            base,
                                            all,
                                            b.start,
                                            new Set(b.choices),
                                          ),
                                        )
                                      : before && b.roman
                                        ? mergeYear(
                                            base,
                                            all,
                                            b.start,
                                            new Set(b.choices),
                                          ).map((f) =>
                                            romanNotes(f.properties).length
                                              ? {
                                                  ...f,
                                                  properties: {
                                                    ...f.properties,
                                                  },
                                                }
                                              : f,
                                          )
                                        : before && b.west
                                          ? preWestFills(
                                              mergeYear(
                                                base,
                                                all,
                                                b.start,
                                                new Set(b.choices),
                                              ),
                                            )
                                          : before && b.central
                                            ? beforeCentral(
                                                mergeYear(
                                                  base,
                                                  all,
                                                  b.start,
                                                  new Set(b.choices),
                                                ),
                                              )
                                            : before && b.south
                                              ? beforeSouth(
                                                  mergeYear(
                                                    base,
                                                    all,
                                                    b.start,
                                                    new Set(b.choices),
                                                  ),
                                                )
                                              : mergeYear(
                                                  base,
                                                  before
                                                    ? all.filter(
                                                        (f) =>
                                                          !/(lantau|zhoushan)$/.test(
                                                            f.properties.id,
                                                          ),
                                                      )
                                                    : all,
                                                  b.start,
                                                  new Set(b.choices),
                                                );
      api.setPolities(
        fills.map((f) =>
          before &&
          !b.gozo &&
          !b.cozumel &&
          !b.tunisia &&
          !b.malta &&
          !b.eastern &&
          !b.roman &&
          !b.west &&
          !b.europe500 &&
          !b.west500 &&
          !b.europeCE &&
          !b.westCE &&
          !b.centralCE &&
          !b.southCE &&
          !b.south &&
          !b.central &&
          f.properties.row === 52
            ? { ...f, properties: { ...f.properties, row: -1 } }
            : f,
        ),
        b.start,
        undefined,
        before && b.europe500
          ? "preEurope500"
          : before && (b.west500 || b.europeCE)
            ? "baseline"
            : "current",
      );
      // Kapsule schedules nested 1 ms debounces. RAF alone can run
      // before a pending path layer has replaced the previous year.
      for (let pass = 0; pass < 5; pass++) {
        await new Promise<void>((done) => setTimeout(done, 5));
        await tick();
      }
      if (globe.polygonsData().length !== fills.length)
        throw Error("Missing geometry");
      for (const [i, point] of b.frames.entries()) {
        if (skip.has(key(i))) continue;
        api.move(point.join(","));
        globe.controls().update();
        updateCoast();
        const start = performance.now();
        while (!updateCoast.ready()) {
          if (performance.now() - start > 30000) throw Error("Coast " + key(i));
          await tick();
        }
        if (
          api
            .camera()
            .split(",")
            .some((x, j) => Math.abs(+x - point[j]) > 0.00001)
        )
          throw Error("Camera " + api.camera() + " expected " + point);
        const camera = globe.camera();
        assertCameraAxis(
          camera.position.toArray(),
          camera.getWorldDirection(camera.position.clone()).toArray(),
        );
        renderer.render(globe.scene(), camera);
        if (renderer.getContext().isContextLost()) throw Error("GPU context");
        const mime = b.lossless ? "image/png" : "image/jpeg";
        const data = canvas.toDataURL(mime, 0.94);
        const bytes = Uint8Array.from(atob(data.split(",")[1]), (c) =>
          c.charCodeAt(0),
        );
        pending.push({ key: key(i), bytes });
        if (!packets || pending.length === 16) await flush();
        if (++group === 4) {
          group = 0;
          await new Promise((done) =>
            setTimeout(done, frameDelay(performance.now() - started)),
          );
          started = performance.now();
          await tick();
        }
        if (!packets && n + 1 - skip.size >= 8000 && n + 1 < total) {
          await flush();
          return true;
        }
        n++;
        if (!pending.length) status.value = n + " / " + total + " · " + key(i);
      }
    }
  await flush();
  if (n !== total) throw Error("Incomplete capture");
  status.value = "완료 " + n + " / " + total;
  return false;
}
button.onclick = () => {
  button.disabled = true;
  status.value = "검사 중";
  void runCapture(
    run,
    location.hash === "#resume" ? () => location.reload() : undefined,
  ).catch((e) => {
    status.value = String(e);
    console.error(e);
  });
};
status.value = "대기";
if (location.hash === "#resume") button.click();
