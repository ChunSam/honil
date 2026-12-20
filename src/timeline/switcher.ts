import { findEpoch, type Epoch } from "../data/epochs";

export function createEpochSwitcher<E extends Epoch, T>(
  epochs: E[],
  load: (epoch: E) => Promise<T>,
  show: (data: T, year: number) => void,
  overlayIds: (year: number) => string[] = () => [],
  // The shown data is out of date from here until the next show, even on failure.
  onStale: () => void = () => {},
) {
  let selected: string | undefined;
  let revision = 0;
  const select = async (year: number) => {
    const epoch = findEpoch(epochs, year);
    if (!epoch) throw new Error(`No epoch for ${year}`);
    const key = JSON.stringify([epoch.start, overlayIds(year).slice().sort()]);
    if (key === selected) return;
    selected = key;
    const request = ++revision;
    onStale();
    try {
      const data = await load(epoch);
      if (request !== revision) return;
      show(data, year);
    } catch (error) {
      if (request !== revision) return;
      selected = undefined;
      throw error;
    }

    const index = epochs.indexOf(epoch);
    for (const neighbor of [epochs[index - 1], epochs[index + 1]]) {
      // Speculative failures are retried by the loader on demand.
      if (neighbor) void load(neighbor).catch(() => {});
    }
  };
  return Object.assign(select, {
    reset() {
      selected = undefined;
      revision++;
    },
  });
}
