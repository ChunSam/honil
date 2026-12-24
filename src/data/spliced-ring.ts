import type { Position } from "geojson";
import type { Detour } from "./coast-detours.ts";
import { ringBox } from "./ring-box.ts";

// A country can take hundreds of detours along one long outline. Keep that
// outline in short blocks with bounding boxes, so that finding a point and
// replacing a stretch do not walk the whole ring each time. The answers
// equal those of locate() and detour() in coast-detours.ts, bit for bit.
type Block = {
  points: Position[];
  // The first point of the next block when the box was made.
  next?: Position;
  box?: number[];
  // The tail of a detour can repeat a point until the next detour.
  raw?: boolean;
};
const size = 64;
const near = 2e-6;
const same = (a: Position, b: Position) => a[0] === b[0] && a[1] === b[1];

function extent(points: Position[], next?: Position) {
  let w = Infinity,
    s = Infinity,
    e = -Infinity,
    n = -Infinity;
  for (let i = next ? -1 : 0; i < points.length; i++) {
    const p = i < 0 ? next! : points[i];
    if (p[0] < w) w = p[0];
    if (p[0] > e) e = p[0];
    if (p[1] < s) s = p[1];
    if (p[1] > n) n = p[1];
  }
  return [w, s, e, n];
}
const outside = (box: number[], x: number, y: number) =>
  x < box[0] - near ||
  x > box[2] + near ||
  y < box[1] - near ||
  y > box[3] + near;

export class SplicedRing {
  private blocks: Block[] | undefined;
  private length: number;
  private readonly box: number[];
  private readonly ring: Position[];
  constructor(ring: Position[]) {
    this.ring = ring;
    this.length = ring.length;
    this.box = ringBox(ring).slice();
  }

  private locate(p: Position) {
    const [x, y] = p;
    const blocks = this.blocks!;
    let start = 0;
    for (let k = 0; k < blocks.length; k++) {
      const block = blocks[k],
        { points } = block,
        next = blocks[k + 1]?.points[0];
      if (!block.box || block.next !== next) {
        block.box = extent(points, next);
        block.next = next;
      }
      if (!outside(block.box, x, y)) {
        const edges = next ? points.length : points.length - 1;
        for (let i = 0; i < edges; i++) {
          const [a, b] = points[i],
            [c, d] = i + 1 < points.length ? points[i + 1] : next!;
          if (
            x < Math.min(a, c) - near ||
            x > Math.max(a, c) + near ||
            y < Math.min(b, d) - near ||
            y > Math.max(b, d) + near
          )
            continue;
          const u = c - a,
            v = d - b,
            length2 = u * u + v * v;
          if (!length2) continue;
          const t = Math.min(
            1,
            Math.max(0, ((x - a) * u + (y - b) * v) / length2),
          );
          if (Math.hypot(a + t * u - x, b + t * v - y) < near)
            return start + i + t;
        }
      }
      start += points.length;
    }
    return -1;
  }

  // Copy the blocks that hold the points from lo up to, but not including, hi.
  private slice(lo: number, hi: number, out: Block[]) {
    let start = 0;
    for (const block of this.blocks!) {
      const { points } = block,
        end = start + points.length;
      if (start >= hi) return;
      if (end > lo)
        out.push(
          lo <= start && end <= hi
            ? block
            : {
                points: points.slice(Math.max(0, lo - start), hi - start),
                raw: block.raw,
              },
        );
      start = end;
    }
  }

  // Returns false, and changes nothing, when detour() finds no answer.
  replace({ from, to, path }: Detour) {
    if (outside(this.box, from[0], from[1]) || outside(this.box, to[0], to[1]))
      return false;
    this.open();
    const a = this.locate(from);
    if (a < 0) return false;
    const b = this.locate(to);
    if (b < 0 || a === b) return false;
    const n = this.length - 1;
    let lo = Math.floor(b) + 1,
      hi = Math.ceil(a > b ? a : a + n);
    if (lo >= n) {
      lo -= n;
      hi -= n;
    }
    const kept: Block[] = [];
    this.slice(lo, Math.min(hi, n), kept);
    if (hi > n) this.slice(0, hi - n, kept);
    const out: Block[] = [{ points: [to] }];
    let last = to,
      length = 1;
    for (let block of kept) {
      let { points } = block;
      if (block.raw) {
        let previous = last;
        points = points.filter((p) => {
          if (same(p, previous)) return false;
          previous = p;
          return true;
        });
        block = { points };
      } else if (points.length && same(points[0], last))
        block = { points: (points = points.slice(1)) };
      if (!points.length) continue;
      out.push(block);
      last = points[points.length - 1];
      length += points.length;
    }
    length += path.length + 2;
    if (length <= 3) return false;
    out.push({ points: [from, ...path, to], raw: true });
    this.blocks = out;
    this.length = length;
    const [w, s, e, north] = extent([from, to, ...path]);
    this.box[0] = Math.min(this.box[0], w);
    this.box[1] = Math.min(this.box[1], s);
    this.box[2] = Math.max(this.box[2], e);
    this.box[3] = Math.max(this.box[3], north);
    return true;
  }

  private open() {
    if (this.blocks) return;
    this.blocks = [];
    for (let i = 0; i < this.ring.length; i += size)
      this.blocks.push({ points: this.ring.slice(i, i + size), raw: true });
  }

  points() {
    return this.blocks ? this.blocks.flatMap((b) => b.points) : this.ring;
  }
}
