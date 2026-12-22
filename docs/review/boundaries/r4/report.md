# R4 · 1500–1799 · report for review

Status: waiting for the independent review.

R4 reuses the R1 tools and the approved East Asian results of B06–B08 (`east-1500-*`). It adds one rule to the coast fit. No attribution, recipe or island group was added.

## Change

1. `src/data/fit-periods.ts` adds 1500–1799. `src/data/coast-detours.json` holds 7,800 paths (1,069 new), 562 patches (10 new) and 178 states (76 new). The first 6,731 paths, 552 patches and 102 states equal R3.
2. New rule in `src/globe/shore-fit.ts`: a coast does not grow into ground that another country already holds. The source gives the East India Company of 1757 a strip inside the Nawabs of Bengal. The nawabs' own edges are far away, so nothing stopped the strip and it grew 192.8 km² into them, up to 4.9 km wide. Test: "does not grow a claim into ground another country already holds". Of the 176 displayed states in all four periods, only the Company in 1757 changes. The rebuild from 1757 gave the same bytes in `coast-detours.json`. A state takes 284 ms to draw on this machine, 279 ms before.

## Checks

Blank land at least 1.8 km wide, not a wholly blank island (`period-gaps.ts`, run as 1500–1649 and 1650–1799):

| State | One country, under 12 km (before) | One country 12–40 km (before) | Several countries, under 12 km (before) | Lost |
| ----- | --------------------------------- | ----------------------------- | --------------------------------------- | ---- |
| 1500  | 0 (1,358)                         | 29 (70)                       | 62 (56)                                 | 0    |
| 1550  | 1 (1,594)                         | 38 (86)                       | 56 (51)                                 | 0    |
| 1600  | 3 (1,781)                         | 39 (95)                       | 56 (50)                                 | 0    |
| 1649  | 1 (1,900)                         | 47 (108)                      | 76 (71)                                 | 0    |
| 1700  | 1 (2,237)                         | 49 (121)                      | 82 (79)                                 | 0    |
| 1757  | 3 (2,542)                         | 42 (119)                      | 87 (81)                                 | 0    |
| 1799  | 3 (2,786)                         | 51 (128)                      | 64 (61)                                 | 0    |

"Lost" is 0 in all 76 states. The one-country strips left (3 distinct in 1500–1649, 7 in 1650–1799) all have an edge on a 4° tile line, across which they meet wider blank land or land that touches a second country. Several-country strips rise slightly, because a wider blank place shrinks to a strip once its coast is fitted. About 600–735 blank places per state touch no country.

`period-fit.ts 1500 1799`: 32 entries, no crossing or inverted ring.

- Long Island, New Netherland and New England, 1642–1664: 2.28 km², 0.38 km wide. Under the 1.8 km rule, so recorded only.
- South India 1529: 0.86 km², 0.28 km wide. Recorded only.
- The rest are one country's own seams (Norway 1.28 km², Q4948 1.04 km²) or under 0.01 km².

Overlaps between countries in all states ([list](overlaps.json)): 145, of which 53 are at least 1.8 km wide, all from the source. The widest are House of Bourbon and France (1540 and 1556), Foix and France, and Lorraine and France.

Captures: 218 of 314 countries change outline ([list](countries.json)). 436 views before and after at 1366×800: a pixel comparison found no land that became sea and no lost colour. Three views were flagged for a colour change. Two are 2–8 pixels. The third (1788, Abkhazia) is the 25% hover tint on Russia, checked against the colour formula and twice recaptured. The captures predate the Bengal rule, which changes only 1757; Bengal 1757 was captured again after it. I looked at 12 pairs with the most filled ground at reduced size, not at all 436. Before left, after right: [Kazakh Khanate, Crimea, Naples, Aegean, Bengal 1757](coasts.jpg).

Samples ([list](samples.json)): 192 of the 200 points were captured and looked at on contact sheets, with no large fault. The other 8 fall in Oceania in years when the data has no country there, so they have no outline to view.

Approved East Asian islands: Korea 1500, the south coast 1595, Dokdo and Ulleungdo 1700, Ryukyu 1500 and 1650, and Tsushima 1750 were compared before and after. Only coast strips changed. One first capture of 1500 showed a coarse Japanese coast. It had been taken before the detailed coast loaded, and two later captures were correct.

1,077 tests, types, lint and format pass.

## Known limits

- Rule 3 as amended: strips touching several countries and one-country ground 12–40 km thick stay blank without ownership evidence.
- Overlaps from the source, inland borders and attributions follow the source. The 1757 double claim in Bengal (3,591 km²) stays as the source draws it.
- Unattributed islands, such as Ulleungdo and many Korean, Aegean and Philippine islets, stay blank as before.

## Reproduce

```
node scripts/build-coast-detours.ts --from 1500    # about 40 min
node scripts/build-coast-patches.ts --from 1500    # about 2 h 45 min
node scripts/boundaries/period-gaps.ts 1500 1649
node scripts/boundaries/period-gaps.ts 1650 1799
node scripts/boundaries/period-fit.ts 1500 1799
node scripts/boundaries/period-samples.ts 1500 1799
node scripts/boundaries/period-countries.ts 1500 1799
VITE_FRAGMENT_PREVIEW=1 npx vite build
```
