import { auditRegion } from "./regional.ts";
await auditRegion(2, 0, [96, 17, 153, 58], (id, _j, _dates, x, y) =>
  [
    id,
    x < 115 ? "west" : x < 124 ? "central" : x < 131 ? "peninsula" : "east",
    y < 28 ? "south" : y < 40 ? "mid" : "north",
  ].join("-"),
);
