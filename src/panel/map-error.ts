// Reports map data that failed to load and offers to load it again.
export function setupMapError() {
  const box = document.querySelector<HTMLElement>(".map-error")!;
  const text = box.querySelector("p")!;
  const button = box.querySelector("button")!;
  let latest = 0;
  let retry: () => Promise<unknown>;
  let busy = false;

  function setBusy(value: boolean) {
    busy = value;
    // Unlike `disabled`, this keeps keyboard focus on the button.
    button.setAttribute("aria-disabled", String(value));
    text.textContent = value
      ? "지도 데이터를 다시 불러오는 중입니다…"
      : "지도 데이터를 불러오지 못했습니다. 잠시 후 다시 시도하세요.";
  }
  function setShown(shown: boolean) {
    box.hidden = !shown;
    const loading = document.querySelector<HTMLElement>(".loading");
    if (loading) loading.hidden = shown;
  }

  function clear() {
    if (box.hidden) return;
    const focused = box.contains(document.activeElement);
    setShown(false);
    if (focused) document.querySelector("main")!.focus();
  }
  function show(error: unknown, task: () => Promise<unknown>) {
    console.error(error);
    retry = task;
    button.textContent = "다시 시도";
    setShown(true);
    setBusy(false);
  }
  async function run(task: () => Promise<unknown>) {
    const request = ++latest;
    try {
      await task();
      // An older success says nothing about a newer failure. Failures always
      // count, because the epoch switcher already drops outdated ones.
      if (request === latest) clear();
    } catch (error) {
      show(error, task);
    }
  }
  button.onclick = () => {
    if (busy) return;
    setBusy(true);
    void run(retry);
  };
  return { run, clear, show };
}
