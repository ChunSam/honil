import { auditRegion } from "./regional.ts";
export function americaKey(
  id: string,
  _j: number,
  _dates: number[],
  x: number,
  y: number,
) {
  return (
    id +
    "-" +
    (y >= 19 ? "north" : x < -94 ? "west" : x < -90 ? "central" : "east")
  );
}
if (import.meta.main) await auditRegion(0, 7, [-179, 6, -29, 72], americaKey);
