import { defaults, readLayers, type Layers } from "../data/layers";
const key = "honil.layers.v1";
export function loadLayerSettings() {
  return readLayers(() => localStorage.getItem(key));
}
export function setupLayers(
  available: (keyof Layers)[],
  apply: (settings: Layers) => void,
) {
  const trigger = document.querySelector<HTMLButtonElement>(".layers-open")!;
  const dialog = document.querySelector<HTMLDialogElement>(".layers")!;
  const form = dialog.querySelector("form")!;
  trigger.hidden = !available.length;
  trigger.onclick = () => dialog.showModal();
  dialog.onkeydown = (e) => {
    if (e.key === "Escape") e.stopPropagation();
  };
  dialog.onclose = () => trigger.focus();
  const controls = Array.from(form.querySelectorAll("select"));
  function show(settings: Layers) {
    for (const control of controls) {
      const field = control.name as keyof Layers;
      control.closest("label")!.hidden = !available.includes(field);
      control.value = settings[field];
    }
    apply(settings);
  }
  function save(settings: Layers) {
    try {
      localStorage.setItem(key, JSON.stringify(settings));
    } catch {
      /* Keep the session choice. */
    }
    show(settings);
  }
  show(loadLayerSettings());
  form.onchange = () =>
    save(
      readLayers(() => JSON.stringify(Object.fromEntries(new FormData(form)))),
    );
  form
    .querySelector("button[type=button]")!
    .addEventListener("click", () => save({ ...defaults }));
}
