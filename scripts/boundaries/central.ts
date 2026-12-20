import { auditRegion } from "./regional.ts";
export function centralKey(
  id: string,
  _j: number,
  _dates: number[],
  x: number,
  y: number,
) {
  const key =
    x < 52
      ? "caucasus"
      : y >= 50
        ? "north"
        : x < 75
          ? "oxus"
          : y < 42
            ? "tarim"
            : "ili";
  return id + "-" + key;
}
if (import.meta.main) await auditRegion(0, 3, [39, 34, 181, 75], centralKey);
