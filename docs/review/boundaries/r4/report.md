# R4 · 1500–1799 · report for review

Status: the first review (commit e630277) and the re-review (commit a421765) requested changes. This version answers both. The third review approved it on 2026-12-23 (commit 7226c97). The re-review found the wrong owner of Kalamos in 1820–1823 and 1828–1863, and ground added on Hokkaido in 1500–1799 against the approved B06 review. Both are fixed.

R4 reuses the R1 tools and the approved East Asian results of B06–B08 (`east-1500-*`). It adds one rule to the coast fit and a list of islands that the fit must leave alone. No recipe or island group was added. The fit itself does paint islands that the source leaves blank, which the first version of this report denied: see [held-islands.md](../held-islands.md).

## Change

1. `src/data/fit-periods.ts` adds 1500–1799. `src/data/coast-detours.json` was rebuilt from nothing for all four periods and holds 7,305 paths, 163 patches and 179 states.
2. New rule in `src/globe/shore-fit.ts`: a coast does not grow into ground that another country already holds. The source gives the East India Company of 1757 a strip inside the Nawabs of Bengal. The nawabs' own edges are far away, so nothing stopped the strip and it grew 192.8 km² into them, up to 4.9 km wide. Test: "does not grow a claim into ground another country already holds". Of all displayed states, only the Company in 1757 changes. The review found that a shortcut in this check could skip a claim after a sample that stayed put; it now tests again there, and a test covers it.
3. 22 islands keep their old shape, 10 of them in this period: the five of the B08 review, Hokkaido, Hormuz, one of the Bissagos, Kastos and Kalamos. Drawing 1700 took 321 ms instead of 255 ms because of the first 21. Hokkaido adds about 40 ms: 310 ms against 272 ms, measured one after the other.
4. The names swapped in 1895–1897 and the double islands of 1800–1913 are corrected as well: [held-islands.md](../held-islands.md).
5. An audit of the period joins (B10) found coasts that stayed grey because the fit of a whole mainland was rejected, and black lines between pieces of one country. Both are fixed, in all periods: [held-islands.md](../held-islands.md#also-corrected).
6. A year now draws in less time. `src/globe/cap-mesh.ts` and `src/globe/cap-stroke.ts` replace two libraries, and outlines are changed in place. The display of all states from 3000 BC to 2024 is the same with and without this change. Longest task in Chrome, before and after: 1700 560 → 271 ms, 1818 808 → 257, 1930 2,025 → 352, 1942 2,304 → 412, 2024 895 → 387.

## Checks

Blank land at least 1.8 km wide, not a wholly blank island (`period-gaps.ts`, run as 1500–1649 and 1650–1799):

| State | One country, under 12 km (before) | One country 12–40 km (before) | Several countries, under 12 km (before) | Several countries 12–40 km | Lost |
| ----- | --------------------------------- | ----------------------------- | --------------------------------------- | -------------------------- | ---- |
| 1500  | 6 (1,358)                         | 29 (70)                       | 62 (56)                                 | 10                         | 0    |
| 1550  | 7 (1,594)                         | 38 (86)                       | 56 (51)                                 | 9                          | 0    |
| 1600  | 8 (1,781)                         | 38 (95)                       | 56 (50)                                 | 6                          | 0    |
| 1649  | 6 (1,900)                         | 42 (108)                      | 76 (71)                                 | 11                         | 0    |
| 1700  | 6 (2,237)                         | 48 (121)                      | 82 (79)                                 | 12                         | 0    |
| 1757  | 8 (2,542)                         | 41 (119)                      | 87 (81)                                 | 15                         | 0    |
| 1799  | 15 (2,786)                        | 50 (128)                      | 64 (61)                                 | 15                         | 0    |

"Lost" is 0 in all 76 states. Of the one-country strips left, 5–6 per state are held islands, and in 1799 seven more (10–163 km²) are on Hokkaido, which stays as the source draws it. The others all have an edge on a 4° tile line, across which they meet wider blank land or land that touches a second country. Several-country strips rise slightly, because a wider blank place shrinks to a strip once its coast is fitted. About 600–735 blank places per state touch no country.

`period-fit.ts 1500 1799`: 49 entries, no crossing or inverted ring. The other three periods have none either.

- Long Island, New Netherland and New England, 1642–1664: 2.28 km², 0.38 km wide. Under the 1.8 km rule, so recorded only.
- South India 1529: 0.86 km², 0.28 km wide. Recorded only.
- The rest are one country's own seams (Norway 1.28 km², Venice 1.04 km²) or under 0.01 km².

Overlaps between countries in all states ([list](overlaps.json)): 145, of which 53 are at least 1.8 km wide, all from the source. The widest are House of Bourbon and France (1540 and 1556), Foix and France, and Lorraine and France.

Captures: 218 of 314 countries change outline ([list](countries.json)). 436 views before and after at 1366×800: a pixel comparison found no land that became sea and no lost colour. Three views were flagged for a colour change. Two are 2–8 pixels. The third (1788, Abkhazia) is the 25% hover tint on Russia, checked against the colour formula and twice recaptured. The captures predate the Bengal rule, which changes only 1757; Bengal 1757 was captured again after it. I looked at 12 pairs with the most filled ground at reduced size, not at all 436. These captures are of commit e630277. For this version all displayed states of 1500–2024 were compared with that commit country by country, and the 24 held-island entries of commit a421765, Iran and the East Indies in 1896, Kalamos 1803, Bengal 1757 and Korea were captured before and after. Two captures were coarse because the detailed coast had not loaded; a second capture was correct. After the re-review, Hokkaido 1520, 1600, 1799 and 1800, Kalamos 1807, 1821, 1840, 1863 and 1864, and Korea 1500 and 1799 were captured on a421765 and on this version: only Hokkaido before 1800 and Kalamos in 1821–1863 differ. Before left, after right: [Kazakh Khanate, Crimea, Naples, Aegean, Bengal 1757](coasts.jpg).

Samples ([list](samples.json)): 192 of the 200 points were captured and looked at on contact sheets, with no large fault. The rebuilt coasts moved 86 of these points; all 86 were captured again on this version, with no large fault. The other 8 fall in Oceania in years when the data has no country there, so they have no outline to view.

Approved East Asian islands: Korea 1500, the south coast 1595, Dokdo and Ulleungdo 1700, Ryukyu 1500 and 1650, and Tsushima 1750 were compared before and after. Only coast strips changed. One first capture of 1500 showed a coarse Japanese coast. It had been taken before the detailed coast loaded, and two later captures were correct.

1,103 tests, types, lint and format pass.

## Known limits

- Rule 3 as amended: strips touching several countries and one-country ground 12–40 km thick stay blank without ownership evidence.
- Overlaps from the source, inland borders and attributions follow the source. The 1757 double claim in Bengal (3,591 km²) stays as the source draws it.
- 179 islands of at least 3 km² that the source leaves blank are painted for the nearest coast, 94 in 1500 and 130 in 1799 ([list](../painted-islands.csv)). 175 of their 557 spans lie more than 5 km from the owner's source outline, at most 26.3 km. They were read by eye against known history, not checked one by one against sources.
- Islands further from a painted coast, such as Ulleungdo and many Korean, Aegean and Philippine islets, stay blank as before.
- From 1799 to 1800 Ulleungdo and many Korean and Aegean islets change from blank to painted, because the approved island groups start in 1800. Coloane is blank in part until 1799 and painted from 1800. On Hokkaido the coloured area grows from 33,430 to 35,294 km², mostly inland, because the approved R1 result keeps the ground that the coast fit added.
- In 1500 the rules for the years before 1500 end, so Samos (476 km²), Gozo (65 km²) and part of the Riviera (158 km²) lose their colour there.
- In 1914 the island groups approved for 1800–1913 end, so 551 places with 27,798 km² turn grey: the Aleutians, St Lawrence Island, the Cyclades, Dalmatia, islets of south-west Korea and others. Going on needs new groups with sources and approval.
- A few lines inside one country stay: Norway at 68.3°N 14.1°E (6 km), Greenland at 60.8°N 45.9°W (9 km), Latium (6 km, 1799) and some of 3 km or less. The pieces overlap there with a gap between them. Lines that the source draws also stay, such as 128 km near Aden in 1880 and 17 km in Madagascar. This entry was wrong for 1800–1913 until the final review; see [held-islands.md](../held-islands.md#also-corrected).
- Switching to a year with many countries still takes longer than the 200 ms goal.
- Source errors left in place are listed in [held-islands.md](../held-islands.md).

## Reproduce

```
node scripts/build-held-islands.ts
# The two coast builds take 30 and 60 minutes when each span below runs in its
# own process: --part FROM TO, then join-coasts.ts. Without --part, one process
# builds every period and takes several hours.
# 1500-1599 1600-1699 1700-1739 1740-1769 1770-1789 1790-1799 1800-1839 1840-1875 1876-1913 1914-1945 1946-2024
node scripts/build-coast-detours.ts
node scripts/build-coast-patches.ts
node scripts/boundaries/period-gaps.ts 1500 1649
node scripts/boundaries/period-gaps.ts 1650 1799
node scripts/boundaries/period-fit.ts 1500 1799
node scripts/boundaries/period-islands.ts 1500 1799
node scripts/boundaries/period-samples.ts 1500 1799
node scripts/boundaries/period-countries.ts 1500 1799
VITE_FRAGMENT_PREVIEW=1 npx vite build
```
