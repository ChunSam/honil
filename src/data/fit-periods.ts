// Periods whose whole map has been checked for the general coast fit,
// coast detours and archipelago groups. Both ends inclusive.
export const FIT_PERIODS: readonly (readonly [number, number])[] = [
  [1800, 1913],
  [1946, 2024],
  // Listed last so the earlier periods keep their generated order.
  [1914, 1945],
  [1500, 1799],
  [-3000, 1499],
];

export const FIRST_FIT_YEAR = Math.min(...FIT_PERIODS.map(([a]) => a));

export const inFitPeriod = (year: number) =>
  FIT_PERIODS.some(([a, b]) => year >= a && year <= b);

export const touchesFitPeriod = (start: number, end: number) =>
  FIT_PERIODS.some(([a, b]) => end >= a && start <= b);
