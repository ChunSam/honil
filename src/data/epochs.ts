export type Epoch = { start: number; end: number };

export function isActive(from: number, to: number, year: number): boolean {
  return from <= year && year <= to;
}

export function computeEpochs(ranges: { from: number; to: number }[]): Epoch[] {
  const boundaries = new Set<number>();
  for (const { from, to } of ranges) {
    boundaries.add(from);
    boundaries.add(to + 1);
  }

  const years = [...boundaries].sort((a, b) => a - b);
  const epochs: Epoch[] = [];
  for (let i = 1; i < years.length; i++) {
    epochs.push({ start: years[i - 1], end: years[i] - 1 });
  }
  return epochs;
}

export function findEpoch<T extends Epoch>(
  epochs: T[],
  year: number,
): T | null {
  let low = 0;
  let high = epochs.length - 1;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const epoch = epochs[mid];
    if (year < epoch.start) high = mid - 1;
    else if (year > epoch.end) low = mid + 1;
    else return epoch;
  }
  return null;
}

export const SLIDER_MIN_YEAR = -3000;
export const SLIDER_MAX_YEAR = 2024;
