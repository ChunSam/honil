import { auditRegion } from "./regional.ts";
export function europeKey(
  id: string,
  _part: number,
  _dates: number[],
  x: number,
  y: number,
) {
  const group =
    y >= 55
      ? x < 5
        ? "atlantic"
        : "baltic"
      : x >= 36 && y >= 45 && y < 49
        ? "azov"
        : x >= 32 && x < 36 && y >= 44 && y <= 46.5
          ? "crimea"
          : x >= 27 && y >= 41
            ? "black"
            : x >= 20 && y < 42
              ? "aegean"
              : x >= 18 && y < 47
                ? "balkan"
                : x >= 8 && x < 18 && y < 46
                  ? "italy"
                  : y < 46
                    ? "west"
                    : x < 3
                      ? "atlantic"
                      : "inland";
  return id + "-" + group;
}
if (import.meta.main) await auditRegion(0, 5, [-16, 30, 52, 76], europeKey);
