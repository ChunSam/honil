import { auditRegion } from "./regional.ts";
export function southKey(
  id: string,
  _j: number,
  _dates: number[],
  x: number,
  y: number,
) {
  const group =
    y < 14
      ? "south"
      : x >= 87
        ? "bengal"
        : x >= 82 && y < 22
          ? "kalinga"
          : x < 76 && y < 27
            ? "indus"
            : y > 28 && x < 78
              ? "northwest"
              : y >= 22
                ? "plain"
                : "deccan";
  return id + "-" + group;
}
if (import.meta.main) await auditRegion(0, 2, [55, -2, 105, 42], southKey);
