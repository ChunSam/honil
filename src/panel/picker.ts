import type { PolityFeature } from "../data/loader";
import type { Names } from "../data/names";
import { filterCountries, listCountries, type Country } from "./countries";

// The globe canvas has no tab stops. This list opens the same details by keyboard.
export function setupPicker(
  names: Names,
  onPick: (feature: PolityFeature, trigger: HTMLElement) => void,
) {
  const trigger = document.querySelector<HTMLButtonElement>(".find-country")!;
  const dialog = document.querySelector<HTMLDialogElement>(".country-picker")!;
  const search = dialog.querySelector("input")!;
  const list = dialog.querySelector("ul")!;
  const status = dialog.querySelector("[role=status]")!;
  const closeButton = dialog.querySelector("button")!;
  // Null while the year on the slider has no loaded map.
  let countries: Country[] | null = null;

  function item({ label, detail, feature }: Country) {
    const row = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.append(label);
    if (detail) {
      const small = document.createElement("small");
      small.textContent = detail;
      button.append(" ", small);
    }
    button.onclick = () => {
      // Close first: the dialog returns focus to the trigger, then the panel takes it.
      dialog.close();
      onPick(feature, trigger);
    };
    row.append(button);
    return row;
  }

  function render() {
    const matches = filterCountries(countries ?? [], search.value);
    list.replaceChildren(...matches.map(item));
    if (!countries)
      status.textContent = "이 연도의 나라 목록을 아직 불러오지 못했어요.";
    else
      status.textContent = matches.length
        ? `${matches.length}곳`
        : "찾는 나라가 없어요. 이름이나 연도를 확인해 주세요.";
  }

  trigger.onclick = () => {
    search.value = "";
    render();
    dialog.showModal();
    list.scrollTop = 0;
    search.focus();
  };
  search.oninput = render;
  closeButton.onclick = () => dialog.close();
  dialog.onclick = (event) => {
    if (event.target === dialog) dialog.close();
  };
  // Escape closes only the dialog, not the panel or sheet behind it.
  dialog.onkeydown = (event) => {
    if (event.key === "Escape") event.stopPropagation();
  };

  function setCountries(next: Country[] | null) {
    countries = next;
    if (!dialog.open) return;
    // Data can change under an open dialog, so never leave old buttons in it.
    const focused = list.contains(document.activeElement);
    render();
    if (focused) search.focus();
  }

  return {
    update(features: PolityFeature[]) {
      trigger.hidden = false;
      setCountries(listCountries(features, names));
    },
    clear: () => setCountries(null),
  };
}
