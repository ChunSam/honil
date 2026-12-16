const storageKey = "honil:map-tip";

// Storage access throws when site data is blocked. The tip then shows each visit.
function wasDismissed() {
  try {
    return localStorage.getItem(storageKey) !== null;
  } catch {
    return false;
  }
}

function remember() {
  try {
    localStorage.setItem(storageKey, "dismissed");
  } catch {
    // Hiding it for this visit is enough.
  }
}

export function setupTip() {
  const tip = document.querySelector<HTMLElement>(".tip")!;
  function dismiss() {
    if (tip.hidden) return;
    tip.hidden = true;
    remember();
  }
  tip.querySelector("button")!.onclick = () => {
    dismiss();
    document
      .querySelector<HTMLElement>(".find-country")!
      .focus({ preventScroll: true });
  };
  tip.hidden = wasDismissed();
  return dismiss;
}
