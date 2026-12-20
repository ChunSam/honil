import { auditRegion } from "./regional.ts";
export function westKey(
  id: string,
  _j: number,
  _dates: number[],
  x: number,
  y: number,
) {
  const group =
    y > 37 && x > 44
      ? "caspian"
      : y > 39
        ? "black"
        : x < 32
          ? "aegean"
          : x >= 46 && y < 33
            ? "gulf"
            : y < 29
              ? "red"
              : x < 37
                ? "levant"
                : y > 35
                  ? "anatolia"
                  : "mesopotamia";
  return id + "-" + group;
}
if (import.meta.main) await auditRegion(0, 4, [20, 6, 66, 49], westKey);
