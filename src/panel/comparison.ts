import {
  comparisonFeatures,
  documentedChange,
  historyComparisonCamera,
} from "../data/changes";
import type { HistoryEvent } from "../data/events";
import { sourceList } from "./panel";
import {
  begin,
  canSplit,
  readPair,
  swap,
  writePair,
  type Pair,
  type Side,
} from "../timeline/compare";
import { interpretation, mapPane } from "../timeline/panes";
import { formatYear } from "../timeline/year";
import type { createGlobe } from "../globe/globe";
import type { PolityFeature } from "../data/loader";
import type { OverlayFeature } from "../data/merge";
import type { Theory } from "../data/theories";

type MapView = ReturnType<typeof createGlobe>;
export function setupComparison(opts: {
  main: HTMLElement;
  events: HistoryEvent[];
  globe: MapView;
  make: (el: HTMLElement) => MapView;
  epochs: Parameters<typeof mapPane>[0];
  overlays: OverlayFeature[];
  params: URLSearchParams;
  theories: Theory[];
  choices: Map<string, string>;
  year: () => number;
  setYear: (year: number) => void;
  reset: () => void;
  switchSide: (from: Side, to: Side, swap: boolean) => void;
  finish: () => void;
  publish: (features: PolityFeature[], year: number) => void;
  clear: () => void;
}) {
  const { main, globe, params } = opts;
  const caption = document.querySelector<HTMLElement>(".side-caption")!;
  const frame = main.parentElement!;
  const bar = document.querySelector<HTMLElement>(".compare-bar")!;
  const note = document.createElement("details");
  note.className = "change-note";
  note.hidden = true;
  bar.append(note);
  function explain() {
    if (!pair) return;
    const candidate = documentedChange(
      pair.years,
      opts.events,
      pair.years.every(
        (y) =>
          !interpretation(y, opts.theories, opts.choices, opts.overlays).size,
      ),
    );
    if (!candidate) return;
    const selected = pair.years.map((y, i) => {
      const rows = panes[i].state.ready() ?? [];
      return comparisonFeatures(candidate.ids(y), rows);
    });
    const current = selected[pair.side],
      other = selected[1 - pair.side];
    if (!current || !other) return;
    const { event } = candidate;
    const title = document.createElement("summary");
    title.textContent =
      "비교 근거 · " + formatYear(event.year) + " " + event.title_ko;
    const body = document.createElement("p");
    body.textContent =
      event.summary_ko +
      " 밝은 선은 사건과 관련된 나라의 지도 경계입니다. 실제 영토 변화의 범위는 이 선만으로 알 수 없습니다.";
    note.replaceChildren(title, body, sourceList(event.sources));
    note.hidden = false;
    globe.outline(current);
    second?.outline(other);
  }
  const open = frame.querySelector<HTMLButtonElement>(".compare-open")!;
  const buttons = [".side-a", ".side-b"].map((s) =>
    bar.querySelector<HTMLButtonElement>(s)!,
  );
  const panes = [mapPane(opts.epochs), mapPane(opts.epochs)];
  let pair: Pair | null = null;
  let second: MapView | undefined;
  let host: HTMLElement | undefined;
  let fallback = false;
  const notice = document.createElement("div");
  notice.setAttribute("role", "status");
  notice.className = "compare-notice";
  bar.append(notice);
  function recover() {
    fallback = true;
    remove();
    notice.textContent = "한 화면에서 A와 B를 번갈아 볼 수 있어요.";
  }
  function remove() {
    const old = second,
      node = host;
    second = undefined;
    host = undefined;
    node?.remove();
    old?.dispose();
    frame.classList.remove("split-map", "b-active");
  }
  function layout() {
    if (!pair) return;
    if (canSplit(frame.clientWidth, fallback)) {
      if (!second) {
        host = document.createElement("div");
        host.className = "second-map";
        host.tabIndex = 0;
        frame.append(host);
        frame.classList.add("split-map");
        const node = host;
        node.addEventListener(
          "webglcontextlost",
          () => {
            if (host !== node) return;
            recover();
            render();
          },
          true,
        );
        try {
          second = opts.make(host);
          second.move(globe.camera());
        } catch (error) {
          console.warn("Using a single map", error);
          recover();
          return;
        }
      }
      frame.classList.toggle("b-active", !!pair.side);
    } else if (second) remove();
  }
  function sideLabel(side: number) {
    return (side ? "B" : "A") + " · " + formatYear(pair!.years[side]);
  }
  async function draw(side: Side, target: MapView, el: HTMLElement) {
    if (!pair) return;
    const y = pair.years[side];
    const pane = panes[side];
    const label = sideLabel(side);
    el.setAttribute("aria-label", label + " 지구본");
    el.inert = true;
    el.setAttribute("aria-busy", "true");

    target.geography.setYear(y);
    try {
      const rows = await pane.show(
        y,
        opts.overlays,
        interpretation(y, opts.theories, opts.choices, opts.overlays),
      );
      if (
        !rows ||
        !pair ||
        (target === globe && pair.side !== side) ||
        (target !== globe && target !== second)
      )
        return;
      // Renderer metadata must not be shared by two WebGL scenes.
      const copy = rows.map((f) => ({ ...f }));
      if (target === globe) opts.publish(copy, y);
      else target.setPolities(copy, y);
      el.inert = false;
      el.removeAttribute("aria-busy");
    } catch {
      if (!pair || (target === globe ? pair.side !== side : target !== second))
        return;
      buttons[side].textContent = label + " · 다시 시도";
    }
  }
  let generation = 0;
  let ready = Promise.resolve();
  function render() {
    if (!pair) return;
    const current = ++generation;
    layout();
    note.hidden = true;
    globe.outline([]);
    second?.outline([]);
    opts.clear();
    caption.hidden = false;
    caption.textContent = sideLabel(pair.side) + " 기준";
    buttons.forEach((b, i) => {
      b.textContent = sideLabel(i);
      b.setAttribute("aria-pressed", String(i === pair!.side));
    });
    const pending = [draw(pair.side, globe, main)];
    const other = pair.side ? 0 : 1;
    if (second && host) pending.push(draw(other, second, host));
    else if (documentedChange(pair.years, opts.events, true)) {
      const y = pair.years[other];
      pending.push(
        panes[other]
          .show(
            y,
            opts.overlays,
            interpretation(y, opts.theories, opts.choices, opts.overlays),
          )
          .then(
            () => {},
            () => {},
          ),
      );
    }
    ready = Promise.all(pending).then(() => {
      if (generation === current && !main.inert && !host?.inert) explain();
    });
  }
  function apply(next: Pair, swapping = false) {
    if (pair && next.side !== pair.side)
      opts.switchSide(pair.side, next.side, swapping);
    pair = next;
    writePair(params, pair);
    opts.setYear(pair.years[pair.side]);
  }
  function enter(next: Pair) {
    opts.reset();
    bar.hidden = false;
    open.hidden = true;
    apply(next);
  }
  open.hidden = false;
  open.onclick = () => {
    enter(begin(opts.year(), globe.camera()));
    buttons[0].focus();
  };
  buttons.forEach(
    (b, i) =>
      (b.onclick = () => {
        if (pair) apply({ ...pair, side: i as Side });
      }),
  );
  bar.querySelector<HTMLButtonElement>(".swap")!.onclick = () => {
    if (pair) apply(swap(pair), true);
  };
  bar.querySelector<HTMLButtonElement>(".end-compare")!.onclick = () => {
    if (!pair) return;
    const original = pair.original;
    generation++;
    globe.outline([]);
    note.open = false;
    pair = null;
    caption.hidden = true;
    opts.finish();
    panes.forEach((p) => p.state.reset());
    remove();
    main.inert = false;
    main.removeAttribute("aria-busy");
    main.setAttribute("aria-label", "지구본");
    writePair(params, null);
    bar.hidden = true;
    open.hidden = false;
    globe.move(original.camera);
    opts.setYear(original.year);
    open.focus();
  };
  new ResizeObserver(() => {
    if (pair && canSplit(frame.clientWidth, fallback) !== !!second) render();
  }).observe(frame);
  const linked = readPair(params);
  return {
    snapshot: () => (pair ? structuredClone(pair) : null),
    resume(snapshot: Pair) {
      enter(snapshot);
      return ready;
    },
    openYears(years: [number, number]) {
      if (pair) return;
      const original = begin(opts.year(), globe.camera());
      globe.move(historyComparisonCamera(years, opts.events));
      enter({ ...original, years });
      buttons[0].focus();
    },
    start() {
      if (linked) {
        linked.original.camera = globe.camera();
        enter(linked);
      }
    },
    activateOther() {
      if (pair && second && !host?.hasAttribute("aria-busy"))
        apply({ ...pair, side: pair.side ? 0 : 1 });
    },
    get second() {
      return second;
    },
    get active() {
      return !!pair;
    },
    render,
    change(year: number) {
      if (pair) {
        pair.years[pair.side] = year;
        writePair(params, pair);
      }
    },
  };
}
