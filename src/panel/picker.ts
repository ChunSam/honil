import { findHistories } from "../data/history";
import {
  emptyGeography,
  type Geography,
  type Location,
} from "../data/geography";
import type { HistoryEvent } from "../data/events";
import type { PolityFeature } from "../data/loader";
import type { Names } from "../data/names";
import { formatYear } from "../timeline/year";
import { filterCountries, listCountries, type Country } from "./countries";
import { searchEvents, searchGeography } from "./search";

const filters = ["all", "country", "event", "geo"] as const;
type Filter = (typeof filters)[number];

// Country hits shown above the events, so event hits stay in view while typing.
const countryPreview = 3;

const emptyText = {
  geo: "찾는 지명이나 교역로가 없어요. 다른 이름으로 찾아보세요.",
  all: "찾는 나라나 사건이 없어요. 이름이나 연도를 확인해 주세요.",
  country: "찾는 나라가 없어요. 이름이나 연도를 확인해 주세요.",
  event: "찾는 사건이 없어요. 사건 이름, 장소나 연도를 확인해 주세요.",
};

// The globe canvas has no tab stops. This list opens the same details by keyboard.
export function setupPicker(
  names: Names,
  onPick: (feature: PolityFeature, trigger: HTMLElement) => void,
  onEvent: (event: HistoryEvent) => void,
  currentYear: () => number,
  onLocate: (location: Location, year?: number) => void,
  onHistory?: (id: string, trigger: HTMLElement) => void,
) {
  const trigger = document.querySelector<HTMLButtonElement>(".find-country")!;
  const dialog = document.querySelector<HTMLDialogElement>(".country-picker")!;
  const search = dialog.querySelector("input")!;
  const results = dialog.querySelector(".results")!;
  const countrySection = results.querySelector<HTMLElement>(".country-hits")!;
  let geography: Geography = emptyGeography;
  const geoSection = results.querySelector<HTMLElement>(".geo-hits")!;
  const geoList = geoSection.querySelector("ul")!;
  const eventSection = results.querySelector<HTMLElement>(".event-hits")!;
  const countryTitle = countrySection.querySelector("h3")!;
  const countryList = countrySection.querySelector("ul")!;
  const eventList = eventSection.querySelector("ul")!;
  const more = countrySection.querySelector<HTMLButtonElement>(".more")!;
  const status = dialog.querySelector("[role=status]")!;
  const closeButton = dialog.querySelector("button")!;
  const filterButtons = filters.map((name) => ({
    name,
    button: dialog.querySelector<HTMLButtonElement>(`[data-filter=${name}]`)!,
  }));
  let filter: Filter = "all";
  // Null while the year on the slider has no loaded map.
  let countries: Country[] | null = null;
  // Undefined until the events arrive, and null if they failed to load.
  let events: HistoryEvent[] | null | undefined;

  function item(
    title: string,
    before: string,
    after: string,
    onSelect: () => void,
  ) {
    const row = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    function small(text: string) {
      const element = document.createElement("small");
      element.textContent = text;
      return element;
    }
    if (before) button.append(small(before), " ");
    button.append(title);
    if (after) button.append(" ", small(after));
    button.onclick = () => {
      // Close first: the dialog returns focus to the trigger, then the panel takes it.
      dialog.close();
      onSelect();
    };
    row.append(button);
    return row;
  }

  function render() {
    const showGeo =
      filter === "geo" || (filter === "all" && !!search.value.trim());
    const hits = showGeo ? searchGeography(geography, search.value, names) : [];
    geoSection.hidden = !hits.length;
    geoList.replaceChildren(
      ...hits.map(({ location, detail, roles }) => {
        const row = item(location.ko, "", detail, () => onLocate(location));
        for (const role of roles) {
          const jump = document.createElement("button");
          jump.type = "button";
          jump.className = "jump";
          jump.textContent =
            formatYear(role.from) +
            " · " +
            (names[role.polity] ?? "백제") +
            " " +
            role.role +
            "로 이동";
          jump.onclick = () => {
            dialog.close();
            onLocate(location, role.from);
          };
          row.append(jump);
        }
        return row;
      }),
    );
    const countryHits =
      filter === "geo" || filter === "event"
        ? []
        : filterCountries(countries ?? [], search.value);
    const profiles =
      onHistory && filter !== "geo" && filter !== "event"
        ? findHistories(search.value)
        : [];
    if (onHistory) {
      const section = results.querySelector<HTMLElement>(".history-hits")!;
      section.hidden = !profiles.length;
      section
        .querySelector("ul")!
        .replaceChildren(
          ...profiles.map((p) =>
            item(p.name_ko, "", "나라 역사", () => onHistory(p.id, trigger)),
          ),
        );
    }
    const eventHits =
      filter === "geo" || filter === "country"
        ? []
        : searchEvents(events ?? [], search.value);
    const preview =
      filter === "all" &&
      search.value.trim() !== "" &&
      (hits.length > 0 || eventHits.length > 0) &&
      countryHits.length > countryPreview;

    countryList.replaceChildren(
      ...(preview ? countryHits.slice(0, countryPreview) : countryHits).map(
        ({ label, detail, feature }) =>
          item(label, "", detail, () => onPick(feature, trigger)),
      ),
    );
    eventList.replaceChildren(
      ...eventHits.map((event) =>
        item(event.title_ko, formatYear(event.year), event.place_ko, () =>
          onEvent(event),
        ),
      ),
    );
    more.hidden = !preview;
    more.textContent = `나라 ${countryHits.length}곳 모두 보기`;
    countrySection.hidden = !countryHits.length;
    eventSection.hidden = !eventHits.length;
    for (const { name, button } of filterButtons)
      button.setAttribute("aria-pressed", String(name === filter));

    const notes: string[] = [];
    if (filter !== "geo" && filter !== "event")
      notes.push(
        countries
          ? `나라 ${countryHits.length}곳`
          : "이 연도의 나라 목록을 아직 불러오지 못했어요.",
      );
    if (filter !== "geo" && filter !== "country")
      notes.push(
        events
          ? `사건 ${eventHits.length}건`
          : events === null
            ? "사건을 불러오지 못했어요. 페이지를 새로 고쳐 주세요."
            : "사건을 불러오는 중이에요.",
      );
    if (showGeo) notes.push("지명·교역로 " + hits.length + "건");
    if (profiles.length) notes.push("나라 역사 " + profiles.length + "건");
    const loaded =
      filter === "geo" ||
      ((filter === "event" || countries) && (filter === "country" || events));
    status.textContent =
      loaded &&
      !profiles.length &&
      !hits.length &&
      !countryHits.length &&
      !eventHits.length
        ? filter === "all" && geography !== emptyGeography
          ? "찾는 나라나 사건, 지명, 교역로가 없어요."
          : emptyText[filter]
        : notes.join(" · ");
  }

  function setFilter(next: Filter) {
    filter = next;
    render();
    results.scrollTop = 0;
  }

  trigger.onclick = () => {
    search.value = "";
    countryTitle.textContent = `${formatYear(currentYear())}의 나라`;
    setFilter("all");
    dialog.showModal();
    results.scrollTop = 0;
    search.focus();
  };
  search.oninput = () => {
    render();
    results.scrollTop = 0;
  };
  for (const { name, button } of filterButtons)
    button.onclick = () => setFilter(name);
  more.onclick = () => {
    setFilter("country");
    // This button is gone now. Go on from the first country it revealed.
    countryList.children[countryPreview]
      ?.querySelector<HTMLElement>("button")
      ?.focus();
  };
  closeButton.onclick = () => dialog.close();
  dialog.onclick = (event) => {
    if (event.target === dialog) dialog.close();
  };
  // Escape closes only the dialog, not the panel or sheet behind it.
  dialog.onkeydown = (event) => {
    if (event.key === "Escape") event.stopPropagation();
  };

  function refresh() {
    if (!dialog.open) return;
    // Data can change under an open dialog, so never leave old buttons in it.
    const focused = results.contains(document.activeElement);
    render();
    if (focused) search.focus();
  }

  return {
    update(features: PolityFeature[]) {
      trigger.hidden = false;
      countries = listCountries(features, names);
      refresh();
    },
    clear() {
      countries = null;
      refresh();
    },
    setGeography(data: Geography) {
      geography = data;
      dialog.querySelector<HTMLButtonElement>("[data-filter=geo]")!.hidden =
        false;
      refresh();
    },
    setEvents(next: HistoryEvent[] | null) {
      events = next;
      refresh();
    },
  };
}
