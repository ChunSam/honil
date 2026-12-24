import { strict as assert } from "node:assert";
import jpeg from "jpeg-js";
import pinned from "../../data-src/roman-islands.json" with { type: "json" };

// Project each main island into the square 50-degree camera. Allow ten
// pixels around the bounds for stroke width and JPEG block neighbours.
export function islandPixels(
  a: Buffer,
  b: Buffer,
  v: number,
  [y, x, h]: number[],
  outside: number[][],
  active?: { ring: number[][] }[],
) {
  if (a.equals(b)) return 0;
  const old = jpeg.decode(a),
    next = jpeg.decode(b);
  for (const image of [old, next])
    assert(image.width === 384 && image.height === 384);
  const c = Math.PI / 180;
  const boxes = (
    active ??
    pinned.rules.filter(
      (r) =>
        v >=
        (r.index === 910
          ? 62
          : r.index === 3913
            ? 70
            : r.index < 3913
              ? 83
              : 64),
    )
  ).map((r) => {
    const pixels = r.ring.map(([lon, lat]) => {
      const t = (lon - x) * c,
        u = lat * c,
        w = y * c;
      const scale =
        192 /
        Math.tan(25 * c) /
        (1 +
          h -
          Math.sin(u) * Math.sin(w) -
          Math.cos(u) * Math.cos(w) * Math.cos(t));
      return [
        192 + scale * Math.cos(u) * Math.sin(t),
        192 -
          scale *
            (Math.cos(w) * Math.sin(u) -
              Math.sin(w) * Math.cos(u) * Math.cos(t)),
      ];
    });
    return [0, 1].map((i) => {
      const values = pixels.map((p) => p[i]);
      return [
        Math.floor(Math.min(...values)) - 10,
        Math.ceil(Math.max(...values)) + 10,
      ];
    });
  });
  let delta = 0;
  for (let i = 0; i < old.data.length; i += 4) {
    if (
      Math.max(
        Math.abs(old.data[i] - next.data[i]),
        Math.abs(old.data[i + 1] - next.data[i + 1]),
        Math.abs(old.data[i + 2] - next.data[i + 2]),
      ) <= 40
    )
      continue;
    const px = (i / 4) % 384,
      py = Math.floor(i / 1536);
    if (
      !boxes.some(([[l, r], [t, b]]) => px >= l && px < r && py >= t && py < b)
    )
      outside.push([v, x, y, h, px, py]);
    delta++;
  }
  return delta;
}
