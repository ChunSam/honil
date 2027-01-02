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
type Rings = Record<string, number[][]>;
export type GroupPart = {
  from: number;
  to: number;
  spans: Record<string, Span[]>;
  rings: Rings;
};
// Put parts built for some years together. A group that the parts do not cover
// in full keeps its stored spans, and it is an error if it has none.
export function joinGroupParts(
  groups: Pick<Group, "id" | "start" | "end">[],
  stored: { groups: { id: string; spans: Span[] }[]; rings: Rings },
  parts: GroupPart[],
) {
  const sorted = [...parts].sort((a, b) => a.from - b.from);
  sorted.forEach((p, i) => {
    if (i && p.from <= sorted[i - 1].to) throw Error("Parts overlap");
  });
  const rings: Rings = {};
  const names = new Map<string, string>();
  // The number after the dash only tells outlines of one island apart.
  const rename = (from: Rings) => (id: string) => {
    const [island, rest] = id.split("-");
    const key = (rest === undefined ? id : island + "-") + from[id].join();
    let name = names.get(key);
    if (!name) {
      name = rest === undefined ? id : `${island}-${names.size}`;
      names.set(key, name);
      rings[name] = from[id];
    }
    return name;
  };
  const spans: Record<string, Span[]> = {};
  for (const { id, start, end } of groups) {
    const own = sorted.filter((p) => p.from <= end && p.to >= start);
    const whole =
      own.length > 0 &&
      own[0].from <= start &&
      own.at(-1)!.to >= end &&
      own.every((p, i) => !i || p.from === own[i - 1].to + 1);
    const old = stored.groups.find((g) => g.id === id);
    if (!whole && !old) throw Error(`The parts do not cover ${id}`);
    const sources = whole
      ? own.map((p) => ({ list: p.spans[id] ?? [], rings: p.rings }))
      : [{ list: old!.spans, rings: stored.rings }];
    const list: Span[] = (spans[id] = []);
    for (const { list: found, rings: from } of sources) {
      const name = rename(from);
      for (const s of found) {
        const next = { ...s, islands: s.islands.map(name) };
        const last = list.at(-1);
        if (
          last &&
          last.to === next.from - 1 &&
          last.owner === next.owner &&
          last.islands.join() === next.islands.join() &&
          last.replaces.join() === next.replaces.join()
        )
          last.to = next.to;
        else list.push(next);
      }
    }
  }
  return { spans, rings };
}
export function inRing([x, y]: number[], ring: number[][]) {
  let odd = false;
  for (let i = 1; i < ring.length; i++) {
    const [a, b] = ring[i - 1],
      [u, v] = ring[i];
    if (b > y !== v > y && x < ((u - a) * (y - b)) / (v - b) + a) odd = !odd;
  }
  return odd;
}
