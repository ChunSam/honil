export type Group = {
  id: string;
  name_ko: string;
  start: number;
  end: number;
  follow: [number, number];
  // When given, nobody else gets the islands, even at the reference point.
  owners?: string[];
  note_ko?: string;
  confidence: number;
  reviewed: boolean;
  sources: string[];
  members: number[];
};
export type Span = {
  from: number;
  to: number;
  owner: string;
  islands: string[];
  // Rough pieces that the outlines replace.
  replaces: string[];
};
export function inRing([x, y]: number[], ring: number[][]) {
  let odd = false;
  for (let i = 1; i < ring.length; i++) {
    const [a, b] = ring[i - 1],
      [u, v] = ring[i];
    if (b > y !== v > y && x < ((u - a) * (y - b)) / (v - b) + a) odd = !odd;
  }
  return odd;
}
