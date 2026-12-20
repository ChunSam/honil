import islands from "../../data-src/medieval-europe-islands.json" with { type: "json" };
import pityusic from "../../data-src/pityusic-islands.json" with { type: "json" };
import iberia from "../../data-src/iberian-peninsula.json" with { type: "json" };
import italy from "../../data-src/medieval-italian-peninsula.json" with { type: "json" };
import original from "../../data-src/italian-peninsula.json" with { type: "json" };
import omissions from "../../data-src/display-omissions.json" with { type: "json" };
import contacts from "../../src/data/europe-500-contacts.json" with { type: "json" };
import parts from "../../src/data/europe-500-parts.json" with { type: "json" };
import pairs from "../../docs/review/boundaries/pre-europe-500/pairs.json" with { type: "json" };

export function masks(v: number, start: number, rows: Set<number>) {
  const active: { ring: number[][] }[] = [
    ...islands.rules,
    ...pityusic.rules,
    ...iberia.rules,
    ...italy.rules.map((r) => ({
      ...r,
      ring: original.rules.find((a) => a.sha256 === r.sha256)!.ring,
    })),
  ].filter((r) => r.reviewed && r.start <= start && r.end >= start);
  for (const r of omissions)
    if (r.reviewed && r.rings && r.start <= start && start <= r.end)
      for (const ring of r.rings) active.push({ ring });
  for (const [state, , , a, , b, , , box] of pairs)
    if (
      state === v &&
      ((a === 3088 && b === 3090) || (a === 2770 && b === 2838))
    ) {
      const [x, y, u, w] = box as number[];
      active.push({
        ring: [
          [x, y],
          [u, y],
          [u, w],
          [x, w],
        ],
      });
    }
  for (const [a, b, x, y] of [...parts, ...contacts])
    if (rows.has(a) && rows.has(b)) active.push({ ring: [[x, y]] });
  return active;
}
