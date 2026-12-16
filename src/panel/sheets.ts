export function setupSheets(clearSelection: () => void) {
  const mobile = window.matchMedia("(max-width: 640px)");
  const events = document.querySelector<HTMLDetailsElement>(".events")!;
  const summary = events.querySelector("summary")!;
  const theories = document.querySelector<HTMLElement>(".theories")!;
  const toggle = theories.querySelector("button")!;
  const groups = theories.querySelector<HTMLElement>(".groups")!;

  function showTheories(open: boolean) {
    groups.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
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

  function reset() {
    events.open = !mobile.matches;
    showTheories(!mobile.matches);
  }
  reset();
  mobile.addEventListener("change", () => {
    reset();
    for (const reading of readings()) reading.open = !mobile.matches;
  });

  toggle.onclick = () => {
    const opening = Boolean(groups.hidden);
    if (opening) {
      events.open = false;
      clearSelection();
      theories.scrollTop = 0;
    }
    showTheories(opening);
    toggle.focus({ preventScroll: true });
  };

  // Close the previous sheet before the summary's native click opens events.
  summary.onclick = () => {
    if (!mobile.matches || events.open) return;
    showTheories(false);
    clearSelection();
    summary.focus({ preventScroll: true });
  };

  window.addEventListener("keydown", (event) => {
    if (!mobile.matches || event.key !== "Escape") return;
    if (events.open) {
      events.open = false;
      summary.focus({ preventScroll: true });
    } else if (!theories.hidden && !groups.hidden) {
      if (collapseReading()) return;
      showTheories(false);
      toggle.focus({ preventScroll: true });
    }
  });

  return {
    setTheoryAvailability(available: boolean) {
      theories.hidden = !available;
      if (!available && mobile.matches) showTheories(false);
    },
    openEvents() {
      if (mobile.matches) showTheories(false);
      // A country picked earlier has nothing to do with this event.
      clearSelection();
      events.open = true;
    },
    openPolity() {
      if (mobile.matches) reset();
    },
  };
}
