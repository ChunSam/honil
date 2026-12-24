import { playNotice } from "../timeline/notices";
import type { HistoryEvent } from "../data/events";
import { createPlayback, type PlayState } from "../timeline/playback";
import { playRange } from "../timeline/play-range";
import { eventStops } from "../timeline/stops";
import { formatYear, stepYear, type Era } from "../timeline/year";

export function setupPlayer(
  events: HistoryEvent[],
  current: () => number,
  present: Parameters<typeof createPlayback>[0],
  openEvent: (event: HistoryEvent) => void,
) {
  const trigger = document.querySelector<HTMLButtonElement>(".play-open")!;
  const dialog = document.querySelector<HTMLDialogElement>(".play-settings")!;
  const bar = document.querySelector<HTMLElement>(".play-bar")!;
  const toggle = bar.querySelector<HTMLButtonElement>(".play-toggle")!;
  const rate = bar.querySelector("select")!;
  const status = bar.querySelector<HTMLElement>(".play-status")!;
  const group = bar.querySelector<HTMLElement>(".play-events")!;
  const edit = bar.querySelector<HTMLButtonElement>(".play-edit")!;
  const form = dialog.querySelector("form")!;
  const error = form.querySelector("p")!;
  const inputs = Array.from(
    form.querySelectorAll<HTMLInputElement>("input[inputmode]"),
  );
  const eras = Array.from(form.querySelectorAll<HTMLSelectElement>(".era"));
  const filter = form.querySelector<HTMLSelectElement>(".stop-mode")!;
  const choices = form.querySelector<HTMLElement>(".stop-choices")!;
  const range = () =>
    playRange(
      eras[0].value as Era,
      inputs[0].value,
      eras[1].value as Era,
      inputs[1].value,
    );
  let from = 1,
    to = 1;
  let stops = eventStops([], "all");
  let last = current();
  let seek: number | undefined;
  const clock = createPlayback(present, notify, (y) => stops.has(y));
  function notify(state: PlayState, y: number) {
    bar.dataset.state = state;
    if (state !== "stopped") last = y;
    const active = state === "playing" || state === "waiting";
    toggle.textContent = active
      ? "일시정지"
      : state === "error"
        ? "재시도"
        : state === "paused"
          ? "계속"
          : state === "completed"
            ? "다시 재생"
            : "재생";
    group.replaceChildren();
    const message = playNotice(state, y, current());
    const hits =
      (state === "completed" || state === "paused") && current() === y
        ? (stops.get(y) ?? [])
        : [];
    status.textContent = [message, ...hits.map((e) => e.title_ko)]
      .filter(Boolean)
      .join(" · ");
    status.classList.toggle("visually-hidden", state !== "error");
    if (hits.length)
      for (const e of hits) {
        const button = document.createElement("button");
        button.textContent = e.title_ko;
        button.onclick = () => openEvent(e);
        group.append(button);
      }
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) clock.pause();
  });
  window.addEventListener("pagehide", clock.pause);
  window.addEventListener("blur", clock.pause);
  document.addEventListener("freeze", clock.pause);
  const canvas = document.querySelector("main canvas")!;
  const restart = bar.querySelector<HTMLButtonElement>(".play-restart")!;
  canvas.addEventListener("webglcontextlost", () => {
    clock.pause();
    toggle.disabled =
      restart.disabled =
      trigger.disabled =
      edit.disabled =
        true;
    status.classList.remove("visually-hidden");
    status.textContent =
      "지도 연결을 복구하고 있어요. 복구 후 직접 재생하세요.";
  });
  canvas.addEventListener("webglcontextrestored", () => {
    toggle.disabled =
      restart.disabled =
      trigger.disabled =
      edit.disabled =
        false;
    status.textContent = "지도가 복구됐어요. 재생 버튼을 눌러 주세요.";
  });
  function start() {
    seek = undefined;
    clock.start(from, to, Number(rate.value));
  }
  toggle.onclick = () => {
    switch (clock.status()) {
      case "playing":
      case "waiting":
        clock.pause();
        break;
      case "paused":
      case "error":
        clock.play();
        break;
      default:
        if (seek !== undefined) {
          const target = seek;
          seek = undefined;
          clock.start(target, to, Number(rate.value));
        } else start();
    }
  };
  rate.onchange = () => clock.speed(Number(rate.value));
  bar.querySelector<HTMLButtonElement>(".play-restart")!.onclick = start;
  function close() {
    clock.stop();
    bar.hidden = true;
    trigger.hidden = false;
  }
  bar.querySelector<HTMLButtonElement>(".play-close")!.onclick = () => {
    close();
    trigger.focus();
  };
  const selected = new Set<string>();
  function options() {
    choices.hidden = filter.value !== "some";
    if (choices.hidden) return;
    const interval = range();
    choices.replaceChildren();
    for (const event of events) {
      if (!interval || event.year < interval[0] || event.year > interval[1])
        continue;
      const label = document.createElement("label"),
        input = document.createElement("input");
      input.type = "checkbox";
      input.checked = selected.has(event.id);
      input.onchange = () => {
        if (input.checked) selected.add(event.id);
        else selected.delete(event.id);
      };
      label.append(input, " " + formatYear(event.year) + " " + event.title_ko);
      choices.append(label);
    }
    if (!choices.childElementCount)
      choices.textContent = "이 구간에 등록된 사건이 없어요.";
  }
  for (const field of [...eras, ...inputs, filter]) field.oninput = options;
  function configure(a: number, b: number) {
    clock.pause();
    [a, b].forEach((y, i) => {
      eras[i].value = y < 0 ? "bce" : "ce";
      inputs[i].value = String(Math.abs(y));
    });
    error.textContent = "";
    options();
    dialog.showModal();
    inputs[0].focus();
  }
  trigger.hidden = false;
  trigger.onclick = () => configure(current(), stepYear(current(), 50));
  edit.onclick = () => configure(from, to);
  dialog
    .querySelector("header button")!
    .addEventListener("click", () => dialog.close());
  form.onsubmit = (e) => {
    e.preventDefault();
    const dates = range();
    if (!dates) {
      error.textContent =
        "기원전 3000년부터 2024년 사이에서 시작과 끝을 순서대로 입력하세요. 0년은 없어요.";
      return;
    }
    const nextStops = eventStops(
      events,
      filter.value === "all"
        ? "all"
        : filter.value === "some"
          ? selected
          : new Set(),
    );
    if (
      filter.value === "some" &&
      ![...nextStops.keys()].some((y) => y >= dates[0] && y <= dates[1])
    ) {
      error.textContent = "구간 안에서 멈출 사건을 선택하세요.";
      return;
    }
    dialog.close();
    prepare(dates, nextStops);
  };
  function prepare(dates: [number, number], nextStops: typeof stops) {
    [from, to] = dates;
    stops = nextStops;
    clock.stop();
    seek = undefined;
    bar.hidden = false;
    trigger.hidden = true;
    edit.textContent = formatYear(from) + " – " + formatYear(to);
    toggle.focus();
  }
  return {
    close,
    preset(range: [number, number]) {
      filter.value = "all";
      prepare(range, eventStops(events, "all"));
    },
    configure,
    pause: clock.pause,
    manual(y: number) {
      clock.pause();
      if (!bar.hidden && y !== last) {
        clock.stop();
        seek = undefined;
        last = y;
        if (y >= from && y <= to) {
          toggle.textContent = "여기서 재생";
          seek = y;
        }
      }
    },
  };
}
