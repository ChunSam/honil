import { auditRegion } from "./regional.ts";
export function africaKey(
  id: string,
  _part: number,
  _dates: number[],
  x: number,
  y: number,
) {
  const group =
    x >= 14 && x < 15 && y >= 35.7
      ? "malta"
      : x >= 40 && y < 12
        ? "horn"
        : x >= 32.75 && y < 29.9
          ? "red"
          : x >= 28 && y >= 29.9
            ? "delta"
            : x >= 27
              ? "nile"
              : x >= 16
                ? "libya"
                : x >= 8
                  ? "punic"
                  : x >= -2
                    ? "numidia"
                    : "west";
  return id + "-" + group;
}
if (import.meta.main) await auditRegion(0, 6, [-30, -40, 62, 38], africaKey);
