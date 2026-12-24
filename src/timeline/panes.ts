import { activeGroups, effectiveTheory, type Theory } from "../data/theories";
import type { OverlayFeature } from "../data/merge";

export function interpretation(
  year: number,
  theories: Theory[],
  choices: ReadonlyMap<string, string>,
  overlays?: OverlayFeature[],
) {
  return new Set(
    activeGroups(theories, year, overlays).map(
      (g) => effectiveTheory(g, choices).id,
    ),
  );
}

// Each pane owns its revision and merged result. loadEpoch shares the underlying
// immutable file promise across panes. Only the latest caller can publish.
export function pane<T>() {
  let revision = 0;
  let current: { key: string; request: Promise<T>; value?: T } | undefined;
  return {
    selection: undefined as string | undefined,
    ready: () => current?.value,
    reset() {
      revision++;
      current = undefined;
      this.selection = undefined;
    },
    async load(key: string, read: () => Promise<T>) {
      const token = ++revision;
      try {
        if (current?.key !== key) current = { key, request: read() };
        const result = await current.request;
        if (token !== revision) return;
        current.value = result;
        return result;
      } catch (error) {
        if (token !== revision) return;
        current = undefined;
        throw error;
      }
    },
  };
}

import { loadEpoch, type PolityFeature } from "../data/loader";
import { displayVersions, mergeDisplayYear } from "../data/merge";
import { findEpoch } from "../data/epochs";
export function mapPane(epochs: Parameters<typeof loadEpoch>[0][]) {
  const state = pane<PolityFeature[]>();
  return {
    state,
    show(year: number, overlays: OverlayFeature[], ids: Set<string>) {
      const epoch = findEpoch(epochs, year);
      if (!epoch) {
        state.reset();
        return Promise.reject(new Error("Invalid year"));
      }
      const versions = displayVersions(overlays, year, ids);
      return state.load(JSON.stringify([epoch.file, versions]), async () =>
        mergeDisplayYear(await loadEpoch(epoch), overlays, year, ids),
      );
    },
  };
}
