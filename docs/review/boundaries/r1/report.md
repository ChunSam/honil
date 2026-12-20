# R1 · 1800–1913 · report for review

Status: submitted for the independent R1 review. Nothing here is approved.

Parts: [coast fit](coast.md), [island groups](islands.md) (drafts, hidden in production), and the drawing fix below.

## Drawing fix

The 200-view sample showed grey slits in northern Siberia. The data has no holes there. The cap library triangulates longitude and latitude as a plane, so far north it made facets several degrees long, and their middle fell under the land mesh. This affected every era. `cap-triangles.ts` and `cap-ears.ts` swap those long diagonals for shorter ones. Borders are sampled finely and are not swapped.

| State | Facets with a chord over 0.04, before → after | Their area, km² |
| ----- | --------------------------------------------- | --------------- |
| 1818  | 23 → 0                                        | 104,416 → 0     |
| 1913  | 74 → 3                                        | 185,477 → 672   |
| 2000  | 182 → 2                                       | 742,264 → 635   |

The triangulated area is unchanged in 1913 and 2000. Views: [Taymyr](caps-taymyr.jpg), [Flores](caps-flores.jpg).

## Checks

- 200 fixed-seed places ([list](samples.json), seed 1800, spread over the 11 regions) at altitude 0.08, 1366×800. All were viewed in contact sheets at half size. The slits were the only new kind of defect. Blank islets and thin strips remain. The captures predate the drawing fix; its effect was checked in separate views.
- 220 of 329 countries change outline ([list](countries.json)). Each has one overview and one changed place, before and after. A colour comparison of the 440 pairs found no land that became blank or sea. Five pairs showed another colour; on recapture they matched, so it was the hover tint. Only those five and the 24 pairs with the largest fill were viewed by eye.
- Overlaps between countries in all 50 states: 92 places, 20 of them at least 1.8 km wide ([list](overlaps.json)). All 20 were in the source before R1: Lippe, Hesse and Saxon enclaves, the Tianjin concessions and the Hooghly settlements. The smaller country is drawn on top in the six views checked.
- [Fixed views](fixed-views.jpg): central Europe 1815, and the Mediterranean and Korea in 1799/1800 and 1913/1914. The coast is coarser just outside the period, because the fit starts in 1800 and ends in 1913.
- 1,054 tests, types and lint pass.

## Known limits

- Strips of at least 3 km² and 0.9 km mean width remain along coasts where several countries meet or the source lies far from the shore. The unpainted interior of continents is counted in the same list, so its total is not a defect count.
- Inland borders and attributions follow the source and were not rebuilt. Straight and stepped lines remain.
- Year switches still exceed the 200 ms target.
- Islands without a checked source stay blank. See [islands.md](islands.md).

## Reproduce

```
node scripts/boundaries/period-fit.ts 1800 1913
node scripts/boundaries/period-samples.ts 1800 1913
node scripts/boundaries/period-countries.ts 1800 1913
VITE_ISLAND_PREVIEW=1 npx vite build
```
