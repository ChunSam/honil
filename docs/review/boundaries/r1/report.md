# R1 · 1800–1913 · report for review

Status: technically approved by the third independent re-review (2026-12-21, commit c6d2f0c) after three rounds of changes. The user approved R1 and all 33 island groups (`reviewed: true`) on 2026-12-21.

Update, 2026-12-23: R4 changed the output of this period after approval (held islands, swapped names in 1895–1897, double islands, Kalamos 1800–1806, coasts whose fit had been rejected, joined pieces, rebuilt paths and patches). The numbers below are those at approval. See [held-islands.md](../held-islands.md).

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

- Every displayed state is audited, including states that begin inside a source epoch.
- 200 fixed-seed places ([list](samples.json), seed 1800, 11 regions) at altitude 0.08, 1366×800. Overlaps between countries ([list](overlaps.json)): 100 places, 20 at least 1.8 km wide, the same 20 as before R1 (Lippe, Hesse and Saxon enclaves, Tianjin concessions, Hooghly settlements).
- 233 of 329 countries change outline ([list](countries.json)). 466 captures before and after: no land became blank or sea; 3 colour changes were the hover tint.
- Changed views were opened in a browser, linked from [coast.md](coast.md) and [islands.md](islands.md). One capture of Korea 1912 showed the "extra information failed" notice; three reloads did not, and the local test server is the likely cause.
- Finding 7: production builds ship only reviewed groups. Finding 8: `earcut` and `delaunator` are declared in `package.json`.
- 1,065 tests, types, lint and format pass.

## Known limits

- Strips touching several countries and one-country ground 12–40 km thick remain (counts in [coast.md](coast.md)). On 2026-12-21 the user amended rule 3: without ownership evidence these stay unpainted and are published as known limits. The narrow one-country strips and the 2 lost places (Puná, Cook Inlet) are now painted by coast patches ([coast.md](coast.md)).
- Inland borders and attributions follow the source.
- Year switches still exceed the 200 ms target.
- Islands without a checked source stay blank. See [islands.md](islands.md). (Corrected in R4: the coast fit does paint many such islands. See [held-islands.md](../held-islands.md).)

## Reproduce

```
node scripts/build-island-groups.ts
node scripts/build-coast-detours.ts
node scripts/boundaries/period-gaps.ts 1800 1913
node scripts/boundaries/period-fit.ts 1800 1913
node scripts/boundaries/period-samples.ts 1800 1913
node scripts/boundaries/period-countries.ts 1800 1913
VITE_ISLAND_PREVIEW=1 npx vite build
```
