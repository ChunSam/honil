# Islands that the coast fit painted, and islands held back

(Since task 9-12 the fit covers all years. Six entries now start in AD 1 and two in 1206, and Kastellorizo and Ro from 1306 and Pserimos from 1202 are held too; see the [record](../coasts.md).) This covers all four fitted periods, 1500–2024. It was written during R4, after the review of commit e630277, and it changes the output of R1–R3.

## What happened

The coast fit follows the real shore. Where a source outline ends beside an islet, the fitted outline can reach it, and the detours and patches then finish it. The earlier reports said that islands without a checked source stay blank. That was wrong. Many islands that the source leaves wholly blank are now painted in the colour of the nearest coast.

Islands of at least 3 km² that the source leaves blank and the display paints by at least 30%, after the correction below ([full list](painted-islands.csv), from `scripts/boundaries/period-islands.ts`):

| Period    | Islands | First year | Last year | Spans | Spans over 5 km from the owner's source outline | Another country within 5 km of that distance |
| --------- | ------- | ---------- | --------- | ----- | ----------------------------------------------- | -------------------------------------------- |
| 1500–1799 | 179     | 94         | 130       | 557   | 175 (at most 26.3 km)                           | 4                                            |
| 1800–1913 | 772     | 520        | 719       | 2,740 | 1,745 (approved island groups included)         | 65 (approved island groups included)         |
| 1914–1945 | 188     | 174        | 173       | 606   | 268 (at most 23.2 km)                           | 3                                            |
| 1946–2024 | 187     | 177        | 179       | 309   | 139 (at most 23.2 km)                           | 2                                            |

All four lists were read by eye for islands known to have had another owner than the nearest coast. For 2024 the painted islands under 3,000 km² were also compared with the modern country map of Natural Earth. That map leaves out about 300 of the smaller ones. The final review found that one of them, Ro, was painted for Turkey. All of them were then checked against the countries within 60 km: 38 have more than one, and none of the 38 is wrong. This check cannot see an owner whose nearby land the map also leaves out, which is how Ro, beside Kastellorizo, had been missed. The shore data has no outline for Strongili (36.114°N 29.637°E), the other Greek islet there, so nothing is drawn on it. The islet at 36.13°N 29.75°E is İç Ada, which is Turkish and stays painted. No such map exists for earlier years, so wrong owners can remain there.

## Islands held back

[`data-src/held-islands.json`](../../../data-src/held-islands.json) lists 26 entries on 23 islands with years, a reason and a source. In those years the display keeps what it drew before the coast fit on the island and about 300 m of water round it. On 11 of the 23 islands that is nothing at all. No country is assigned. `scripts/build-held-islands.ts` makes `src/data/held-islands.json`, `keepHeld` in `src/data/held-islands.ts` applies it, and both coast builders skip held islands. Tests: `tests/held-islands.test.ts`.

| Island                                                                   | Held years           | Fit had given it to               |
| ------------------------------------------------------------------------ | -------------------- | --------------------------------- |
| Coloane, an island west of it, two off Leizhou, one in the Yangtze mouth | 1500–1799            | Portugal or Spain; Ming, Qing     |
| Hokkaido (keeps the partial source outline)                              | 1500–1799            | Japan                             |
| Hormuz                                                                   | 1500–1621, 1794–1868 | Aq Qoyunlu, Safavids; Qajars      |
| Pecixe                                                                   | 1500–1686            | Mali; Portugal, Spain             |
| Kastos                                                                   | 1500–1863            | Ottoman Empire, Greece            |
| Kalamos (the approved Ionian groups paint it in 1800–1806 and from 1820) | 1500–1863            | Ottoman Empire, Greece            |
| Sebatik                                                                  | 1891–1941, 1946–2024 | Dutch East Indies, Indonesia      |
| Tenedos (Bozcaada)                                                       | 1912–1923            | Ottoman Empire, British Empire    |
| Kastellorizo                                                             | 1913–2024            | Ottoman Empire, Turkey            |
| Ro (islet beside Kastellorizo)                                           | 1913–2024            | Ottoman Empire, Turkey            |
| Kamaran                                                                  | 1915                 | Ottoman Empire                    |
| Farasan al-Kabir                                                         | 1919–2024            | Yemen                             |
| Sylt                                                                     | 1922–1935, 1945–2024 | Denmark                           |
| Kotlin (Kronstadt)                                                       | 1941–1944            | Nazi Germany                      |
| Rab, Prvić, Čiovo                                                        | 1941–1943            | Independent State of Croatia      |
| Boigu                                                                    | 1946–2024            | New Guinea                        |
| Anjouan                                                                  | 1976–2024            | Cabo Verde (a source label error) |

The first five were found by the B08 review of 1500–1799 East Asia.

After the final review every position was looked up in OpenStreetMap. Two entries had the wrong name: Pecixe had been listed as one of the Bissagos, and Anjouan as Grande Comore. The held years stay the same.

Hokkaido is a large island that Japan held only in part. The approved [B06 review](east-1500-coast.md) says not to fill it from that part, because dated limits are missing. The fit had added 189 km² in 1500–1551, 600 km² in 1552–1798 and 1,864 km² in 1799, mostly inland and up to 18.6 km thick. The re-review of commit a421765 found this. The price is that a few narrow shore strips of the source stay blank there, most of them in 1799. From 1800 the approved R1 result still has the added ground.

Where the source itself paints part of a held island, that part stays, right or wrong: the five East Asian islands (30–87%), Hokkaido (2–43%), Pecixe (84% for Mali until the source drops it), Sylt (6%), Farasan (59%), Boigu (30%), Anjouan (40%) and Sebatik (65%). Giving these islands to a country needs recipes with sources and the user's approval.

## Also corrected

- **Swapped names, 1895–1897.** Cliopatria labels the outline of Iran "Dutch East Indies" and the archipelago "Qajar Dynasty", and puts Iran inside "(Netherlands)". `restoreSwappedNames` in `scripts/build-epochs.ts` swaps them back. The neighbouring years show the right pairs. A search of all polities found no other swap. Only `public/data/base/1895.topojson` changes.
- **Double islands, 1800–1913.** Coast patches were measured without the island groups, which were drafts then. After the user approved the groups on 2026-12-21, 375 patches repeated an island that a group of the same country already painted. The colour and the selected country were the same, so nothing showed. The builder now counts approved groups.
- **Kalamos, 1800–1806, 1820–1823 and 1828–1863.** It belongs to the approved Ionian recipes, but the generated file lacked it in these years. The fit had painted it for the holder of the mainland first, so the group builder left it alone.

- **Rejected fits.** A tiny piece that overlapped its own mainland in the source made the fit of the whole mainland fail. The Caspian coast of the Soviet Union then stayed grey in most states of 1932–1972 and 1976–1991, and so did coasts of the Tsardom of Russia, Russia after 1991, Muhammad Ali's Egypt, Aceh, Hawaii and Daman. The fit now accepts an overlap that the source already had. If a trial fails, it starts trimming at two other places on the ring before it gives up. Tests: `tests/shore-fit.test.ts`.
- **Lines inside one country.** Patches and moved coasts met other pieces of the same country, and the map drew a border between them. Such pieces are now joined into one (`src/data/join-parts.ts`), and the evidence lines along an old coast follow the new one (`borderPaths` in `src/globe/borders.ts`). In Korea of 1932–1945, 442 km of old coast had stayed as a line inside the land; now none does. Tests: `tests/coast-detours.test.ts`.
- **Lines through the approved island groups, 1800–1913.** The first correction missed these; the final review found them on Euboea, in Lofoten and in south-east Alaska. The rest of a partly painted island is stored to four decimals, so its edge lies up to eleven metres from the piece beside it, and the two were not joined. Sometimes the source also splits one owner into two rows, and the rest went to the wrong one. The two are now joined with a wider tolerance and in the row beside them (`src/data/island-groups.ts`). Edges between pieces of one country fell from 1,940 km to 144 km in 1880, which equals the source, and from between 976 and 1,887 km to between 6 and 23 km in 1812, 1829, 1863 and 1913.
- **Spikes in the source.** The Mughal outline of 1744–1756 runs 200 km out over the Afsharids and straight back, which drew a line. The Holy Roman Empire of 1741–1743 has a 7 km spike. `dropSpikes` in `scripts/build-epochs.ts` removes the three tips. Four files in `public/data/base/` change.
- **Line at 180 degrees.** The Fiji outlines stop at 180 degrees, which drew a line through Taveuni. `src/globe/cap-stroke.ts` leaves out edges along that meridian.

## Effect on R1–R3

Every displayed state of 1500–2024 was compared with commit e630277. The changes are the held islands, Kalamos, the names of 1895–1897, the coasts that the rejected fits had left grey, the joined pieces, and coast paths and patches that were rebuilt on the new fit (7,305 paths and 163 patches instead of 7,800 and 562). To look for lost colour, about 4.5 million points just inside the changed old outlines were tested. Points without colour now lie on held islands, where the old outline ran out over water, or in two places that the source leaves blank and that touch two countries, so rule 3 leaves them blank: 31.6°N 25.1°E in 1840–1841 (70 km², was Ottoman Tripolitania) and 45.5°N 37.6°E in 1944 (62 km², was Nazi Germany). `period-gaps.ts` counts no blank land that the source paints.

## Source errors left in place

Comoros and Mayotte as Cabo Verde after 1976 and French India before 1842; Caicos under the Bahamas after 1973; the US Virgin Islands under Saint Kitts and Anguilla under Sint Maarten; Zhujiajian under the Republic of China until 1952; Zhoushan under the Taiping in 1861–1864; Greenland as the USA in 1941–1945; New Caledonia as French Indochina; the Japanese island at 25.07°N 119.13°E in 1920–1923.

One unclear case stays painted: the sand island south of Long Island (40.61°N 73.41°W, 41 km²) goes to New Netherland in 1642–1669. It lies 1.0 km from that outline and 3.6 km from the English one.
