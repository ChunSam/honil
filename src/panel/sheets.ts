import { sheetQuery } from "./layout";

const tabNames = ["events", "polity", "theories"] as const;
export type Tab = (typeof tabNames)[number];

// One panel with three tabs: beside the map, or as a collapsible sheet under it.
export function setupSheets(clearSelection: () => void) {
  const sheet = window.matchMedia(sheetQuery);
  const app = document.querySelector<HTMLElement>(".app")!;
  const side = document.querySelector<HTMLElement>(".side-panel")!;
  const handle = document.querySelector<HTMLButtonElement>(".sidebar-toggle")!;
  const body = side.querySelector<HTMLElement>(".panel-body")!;
  const toggle = side.querySelector<HTMLButtonElement>(".sheet-toggle")!;
  const groups = side.querySelector<HTMLElement>(".groups")!;
  const noTheory = side.querySelector<HTMLElement>(".theory-empty")!;
  const context = document.querySelector<HTMLElement>(".theory-context")!;
  const tabs = tabNames.map((name) => ({
    name,
    button: side.querySelector<HTMLButtonElement>(`#tab-${name}`)!,
    panel: side.querySelector<HTMLElement>(`#panel-${name}`)!,
  }));
  let active: Tab = "events";
  // Keep the two layouts independent across rotations.
  let sidebarClosed = false;
  let collapsed = true;

  function render() {
    // The stylesheet hides the event pin while another tab is being read.
    app.dataset.tab = active;
    for (const { name, button, panel } of tabs) {
      button.setAttribute("aria-selected", String(name === active));
      button.tabIndex = name === active ? 0 : -1;
      panel.hidden = name !== active;
    }
    side.hidden = !sheet.matches && sidebarClosed;
    handle.hidden = sheet.matches;
    handle.setAttribute("aria-expanded", String(!side.hidden));
    handle.title = side.hidden ? "사이드바 펼치기" : "사이드바 접기";
    handle.setAttribute("aria-label", handle.title);
    body.hidden = sheet.matches && collapsed;
    toggle.setAttribute("aria-expanded", String(!body.hidden));
    toggle.textContent = body.hidden ? "펼치기" : "접기";
  }

  function open(tab: Tab) {
    active = tab;
    collapsed = false;
    if (!sheet.matches) sidebarClosed = false;
    render();
  }

  // Leaves the full map, with focus on the way back to the text.
  function collapse() {
    collapsed = true;
    render();
    toggle.focus({ preventScroll: true });
  }

  const readings = () =>
    groups.querySelectorAll<HTMLDetailsElement>(".theory-reading");

  // Collapse the explanation around the focus before closing the whole sheet.
  function collapseReading() {
    const reading = [...readings()].find(
      (r) => r.open && r.contains(document.activeElement),
    );
    if (!reading) return false;
    reading.open = false;
    reading.querySelector("summary")!.focus({ preventScroll: true });
    return true;
  }

  render();
  sheet.addEventListener("change", () => {
    render();
    for (const reading of readings()) reading.open = !sheet.matches;
  });

  handle.onclick = () => {
    sidebarClosed = !sidebarClosed;
    render();
  };

  toggle.onclick = () => {
    if (body.hidden) open(active);
    else collapse();
  };

  tabs.forEach(({ name, button }, index) => {
    button.onclick = () => open(name);
    button.onkeydown = (event) => {
      // Shift and other modifiers stay with the global year shortcuts.
      if (event.shiftKey || event.ctrlKey || event.metaKey || event.altKey)
        return;
      const last = tabs.length - 1;
      const targets: Record<string, number> = {
        ArrowLeft: index === 0 ? last : index - 1,
        ArrowRight: index === last ? 0 : index + 1,
        Home: 0,
        End: last,
      };
      const next = tabs[targets[event.key]];
      if (!next) return;
      // Handled here, so the year does not move as well.
      event.preventDefault();
      open(next.name);
      next.button.focus();
    };
  });

  context.onclick = () => {
    open("theories");
    tabs[2].button.focus({ preventScroll: true });
  };

  window.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !sheet.matches || collapsed) return;
    if (active === "theories" && collapseReading()) return;
    collapse();
  });

  return {
    open,
    collapse,
    setTheoryAvailability(available: boolean) {
      groups.hidden = !available;
      noTheory.hidden = available;
      context.hidden = !available;
    },
    // For an event found by search: an earlier country has nothing to do with it.
    openEvents() {
      open("events");
      clearSelection();
    },
    closePolity() {
      if (active !== "polity") return;
      active = "events";
      collapsed = true;
      render();
    },
  };
}
