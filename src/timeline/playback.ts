import { stepYear, readYear } from "./year";

export type PlayState =
  "stopped" | "waiting" | "playing" | "paused" | "completed" | "error";
export function createPlayback(
  present: (year: number, current: () => boolean) => Promise<void>,
  notify: (state: PlayState, year: number) => void,
  stopAt: (year: number) => boolean = () => false,
) {
  let state: PlayState = "stopped",
    year = 1,
    end = 1,
    rate = 1,
    revision = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let committed = false;
  function transition(next: PlayState) {
    state = next;
    notify(next, year);
  }
  function cancel() {
    clearTimeout(timer);
    revision++;
  }
  function schedule(elapsed = 0) {
    clearTimeout(timer);
    timer = setTimeout(
      () => {
        year = stepYear(year, 1);
        void show();
      },
      Math.max(0, 1000 / rate - elapsed),
    );
  }
  async function show() {
    const token = ++revision;
    const started = performance.now();
    committed = false;
    transition("waiting");
    try {
      await present(year, () => token === revision);
    } catch {
      if (token === revision) transition("error");
      return;
    }
    if (token !== revision) return;
    committed = true;
    if (year === end) return transition("completed");
    if (stopAt(year)) return transition("paused");
    schedule(performance.now() - started);
    transition("playing");
  }
  function speed(value: number) {
    if (![1, 5, 10].includes(value))
      throw RangeError("Unsupported playback rate");
    rate = value;
    if (state === "playing") schedule();
  }
  return {
    status: () => state,
    speed,
    start(from: number, to: number, value: number) {
      if (!readYear(String(from)) || !readYear(String(to)) || from > to)
        throw RangeError("Invalid playback interval");
      speed(value);
      cancel();
      year = from;
      end = to;
      void show();
    },
    pause() {
      if (state === "playing" || state === "waiting") {
        cancel();
        transition("paused");
      }
    },
    play() {
      if (state !== "paused" && state !== "error") return;
      if (!committed) return void show();
      schedule();
      transition("playing");
    },
    stop() {
      cancel();
      transition("stopped");
    },
  };
}
