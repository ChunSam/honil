import { auditRegion } from "./regional.ts";
await auditRegion(2, 1, [88, -16, 146, 29], (id, _part, _dates, x, y) =>
  [
    id,
    x < 100 ? "west" : x < 107 ? "central" : "east",
    y < 0 ? "south" : y < 13 ? "mid" : "north",
  ].join("-"),
);
