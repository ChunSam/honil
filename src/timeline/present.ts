import { findEpoch } from "../data/epochs";
import { loadEpoch } from "../data/loader";

export function presentYear(
  prepare: (year: number) => Promise<unknown>,
  commit: (year: number) => Promise<void>,
) {
  return async (year: number, current: () => boolean) => {
    await prepare(year);
    if (current()) await commit(year);
  };
}

// Only request the next required epoch. The normal switcher owns the two
// neighbor prefetches and the same cache is used for the synchronous handoff.
export function mapPresenter(
  epochs: Parameters<typeof loadEpoch>[0][],
  setYear: (year: number) => void,
  whenReady: () => Promise<void>,
) {
  return presentYear(
    async (year) => {
      const epoch = findEpoch(epochs, year);
      if (!epoch) throw Error("Missing playback epoch");
      await loadEpoch(epoch);
    },
    async (year) => {
      setYear(year);
      await whenReady();
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => resolve()),
      );
    },
  );
}
