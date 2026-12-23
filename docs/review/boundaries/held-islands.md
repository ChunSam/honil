# Islands that the coast fit painted, and islands held back

This covers all four fitted periods, 1500–2024. It was written during R4, after the review of commit e630277, and it changes the output of R1–R3.

## What happened

The coast fit follows the real shore. Where a source outline ends beside an islet, the fitted outline can reach it, and the detours and patches then finish it. The earlier reports said that islands without a checked source stay blank. That was wrong. Many islands that the source leaves wholly blank are now painted in the colour of the nearest coast.

Islands of at least 3 km² that the source leaves blank and the display paints by at least 30%, after the correction below ([full list](painted-islands.csv), from `scripts/boundaries/period-islands.ts`):

| Period    | Islands | First year | Last year | Spans | Spans over 5 km from the owner's source outline | Another country within 5 km of that distance |
| --------- | ------- | ---------- | --------- | ----- | ----------------------------------------------- | -------------------------------------------- |
| 1500–1799 | 179     | 94         | 130       | 557   | 175 (at most 26.3 km)                           | 4                                            |
| 1800–1913 | 772     | 520        | 719       | 2,737 | 1,741 (approved island groups included)         | 58 (approved island groups included)         |
| 1914–1945 | 188     | 174        | 173       | 606   | 268 (at most 23.2 km)                           | 3                                            |
| 1946–2024 | 187     | 177        | 179       | 309   | 139 (at most 23.2 km)                           | 2                                            |

All four lists were read by eye for islands known to have had another owner than the nearest coast. For 2024 every painted island under 3,000 km² was also compared with the modern country map of Natural Earth. No such map exists for earlier years, so wrong owners can remain there.

## Islands held back

[`data-src/held-islands.json`](../../../data-src/held-islands.json) lists 24 entries on 21 islands with years, a reason and a source. In those years the display keeps what it drew before the coast fit on the island and about 300 m of water round it. That is mostly nothing. No country is assigned. `scripts/build-held-islands.ts` makes `src/data/held-islands.json`, `keepHeld` in `src/data/held-islands.ts` applies it, and both coast builders skip held islands. Tests: `tests/held-islands.test.ts`.

| Island                                                                   | Held years           | Fit had given it to               |
| ------------------------------------------------------------------------ | -------------------- | --------------------------------- |
| Coloane, an island west of it, two off Leizhou, one in the Yangtze mouth | 1500–1799            | Portugal or Spain; Ming, Qing     |
| Hormuz                                                                   | 1500–1621, 1794–1868 | Aq Qoyunlu, Safavids; Qajars      |
| Island of the Bissagos                                                   | 1500–1686            | Mali; Portugal, Spain             |
| Kastos                                                                   | 1500–1863            | Ottoman Empire, Greece            |
| Kalamos (the approved Ionian group fills it in 1800–1806 and from 1820)  | 1500–1819            | Ottoman Empire                    |
| Sebatik                                                                  | 1891–1941, 1946–2024 | Dutch East Indies, Indonesia      |
| Tenedos (Bozcaada)                                                       | 1912–1923            | Ottoman Empire, British Empire    |
| Kastellorizo                                                             | 1913–2024            | Ottoman Empire, Turkey            |
| Kamaran                                                                  | 1915                 | Ottoman Empire                    |
| Farasan al-Kabir                                                         | 1919–2024            | Yemen                             |
| Sylt                                                                     | 1922–1935, 1945–2024 | Denmark                           |
| Kotlin (Kronstadt)                                                       | 1941–1944            | Nazi Germany                      |
| Rab, Prvić, Čiovo                                                        | 1941–1943            | Independent State of Croatia      |
| Boigu                                                                    | 1946–2024            | New Guinea                        |
| Grande Comore                                                            | 1976–2024            | Cabo Verde (a source label error) |

The first five were found by the B08 review of 1500–1799 East Asia.

Where the source itself paints part of a held island for the wrong country, that part stays: Sylt (5%), Farasan (a strip), Boigu (a strip), Grande Comore (40%) and Sebatik (two thirds). Giving these islands to a country needs recipes with sources and the user's approval.

## Also corrected

- **Swapped names, 1895–1897.** Cliopatria labels the outline of Iran "Dutch East Indies" and the archipelago "Qajar Dynasty", and puts Iran inside "(Netherlands)". `restoreSwappedNames` in `scripts/build-epochs.ts` swaps them back. The neighbouring years show the right pairs. A search of all polities found no other swap. Only `public/data/base/1895.topojson` changes.
- **Double islands, 1800–1913.** Coast patches were measured without the island groups, which were drafts then. After the user approved the groups on 2026-12-21, 375 patches repeated an island that a group of the same country already painted. The colour and the selected country were the same, so nothing showed. The builder now counts approved groups.
- **Kalamos, 1800–1806.** It belongs to the approved Ionian recipe, but the generated file lacked it in these years.

- **Rejected fits.** A tiny piece that overlapped its own mainland in the source made the fit of the whole mainland fail. The Caspian coast of the Soviet Union then stayed grey in most states of 1932–1972 and 1976–1991, and so did coasts of the Tsardom of Russia, Russia after 1991, Muhammad Ali's Egypt, Aceh, Hawaii and Daman. The fit now accepts an overlap that the source already had. If a trial fails, it starts trimming at two other places on the ring before it gives up. Tests: `tests/shore-fit.test.ts`.
- **Lines inside one country.** Patches and moved coasts met other pieces of the same country, and the map drew a border between them. Such pieces are now joined into one (`src/data/join-parts.ts`), and the evidence lines along an old coast follow the new one (`borderPaths` in `src/globe/borders.ts`). In Korea of 1932–1945, 442 km of old coast had stayed as a line inside the land; now none does. Tests: `tests/coast-detours.test.ts`.

## Effect on R1–R3

Every displayed state of 1500–2024 was compared with commit e630277. The changes are the held islands, Kalamos, the names of 1895–1897, the coasts that the rejected fits had left grey, the joined pieces, and coast paths and patches that were rebuilt on the new fit (7,307 paths and 163 patches instead of 7,800 and 562). To look for lost colour, about 4.5 million points just inside the changed old outlines were tested. Points without colour now lie on held islands, or where the old outline ran out over water. `period-gaps.ts` counts no blank land that the source paints.

## Source errors left in place

Comoros and Mayotte as Cabo Verde after 1976 and French India before 1842; Caicos under the Bahamas after 1973; the US Virgin Islands under Saint Kitts and Anguilla under Sint Maarten; Zhujiajian under the Republic of China until 1952; Zhoushan under the Taiping in 1861–1864; Greenland as the USA in 1941–1945; New Caledonia as French Indochina; the Japanese island at 25.07°N 119.13°E in 1920–1923.

One unclear case stays painted: the sand island south of Long Island (40.61°N 73.41°W, 41 km²) goes to New Netherland in 1642–1669. It lies 1.0 km from that outline and 3.6 km from the English one.
