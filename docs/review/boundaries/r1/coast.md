# R1 · 1800–1913 · coast

Status: changed after the first R1 review and the first re-review (both CHANGES REQUESTED). Awaiting re-review. Nothing here is approved.

## Change

1. `fitsWholeCoast` runs the B05 coast fit for 1800–1913, as before.
2. New: coast detours. `scripts/build-coast-detours.ts` finds bare land that touches exactly one country and the sea, is at least 1.2 km and under 12 km thick, and replaces that part of the country's outline with a path along the real coast. A path is kept only if it does not cross itself, covers no other country (0.02 km²), and adds the bare ground within 2 km² + 2 %. Extra bare ground inside a closed lagoon may come along, up to 1.5 times the gap, when nobody paints it. Each gap keeps up to four paths, from loose to exact; when two detours cross across a narrow channel the tighter one is used. `src/data/coast-detours.json` (5,111 paths, about 300 kB compressed) loads only for 1800–1913. `applyCoastDetours` runs last in `shoreFit`, and not while a theory is shown.
3. Detours also apply to overlay rows. Korea in 1911–1913 is drawn by the reviewed overlay, and its coast left 27 strips. The recipe is unchanged; only the drawn outline follows the coast.
4. New: coast patches. `scripts/build-coast-patches.ts` runs after the detours and draws the remaining ground as an extra part of one country (see the count in the Checks section). It first gives back land that the fit took away, to the country that painted it before the fit. Then it adds bare ground 1.2–12 km thick that touches exactly one country, or touches none and was painted by one before the fit. Patches are not limited to the coast: a narrow strip inland that touches one country only is painted too. Ground cut by a 4° tile line is joined across tiles before its thickness and neighbours are measured, so a corner of a wide blank area is not painted (found by the second re-review). Patches are computed without the draft island groups, which production hides. Patches are wound like the country's outer ring; a reversed ring would fill the whole globe outside it (found in screenshots during this round).
5. The audits now walk every displayed state (`scripts/boundaries/states.ts`), including those that start inside a source epoch (finding 2).

## Checks (`node scripts/boundaries/period-gaps.ts 1800 1913`)

Blank land at least 1.8 km wide (3 px at altitude 0.08) that is not a wholly blank island:

| State       | One country, under 12 km | One country, 12–40 km | Several countries, under 12 km |
| ----------- | ------------------------ | --------------------- | ------------------------------ |
| 1818 before | 576 (review count)       | 25                    | 166                            |
| 1818 now    | 0 (see below)            | see below             | see below                      |
| 1913 now    | 1 tile piece (see below) | see below             | see below                      |

There are 426 patches. Most are the unpainted rest of islands that a country already paints in part (Norway, Scotland, Alaska, Korea, the Aegean); they are needed because production hides the draft island groups. No land that the fit stops painting remains (`lost` is empty). The audit still lists 9 one-country strips under 12 km. Each is a piece cut by a 4° tile line, and the patch builder rejected it after joining it with the neighbouring tiles, because the joined area is 12 km or thicker or touches several countries (for example northern British Columbia 1863–1899, 1,240 km² in one tile). The audit measures each tile alone, so it cannot see this. The audit's `one` column still counts ground that touches no country (polar land, unclaimed coasts) and ground 12–40 km thick; both stay blank under the amended rule 3. Several-country strips: 70 in 1800, 73 in 1816, 91 in 1913. The list is in `coverage/boundaries/gaps-1800-1913.json`.

Puná 1811–1821 and Cook Inlet 1828–1845 are painted again. Usedom, Chile and the Canadian Arctic are fixed by detours.

`period-fit.ts`: no new overlap between countries above 1e-6 km², except Honduras / British Mosquitia 1846–1860 (1.2 km²) and Spanish Florida / USA 1814 (0.26 km²), both under 1.8 km wide. Same-country overlaps: Q71084 in 1809 (1.0 km²).

## Known limits (rule 3 as amended by the user on 2026-12-21)

- Strips that touch several countries: no evidence says whose they are.
- One-country ground 12–40 km thick: for example the interior of Ezo, Creek land in Georgia and the Orinoco delta. The source may leave it blank on purpose.

Views before (left) and now (right): [Adriatic 1818](adriatic-1818.jpg), [Mediterranean 1912](mediterranean-1912.jpg), [Dardanelles 1913](dardanelles-1913.jpg), [Korea 1912](korea-1912.jpg), [patched places](patches.jpg) (Middle East 1810, British Columbia 1870, Lofoten 1850, Korea 1880, Alaska 1850, Gallipoli 1818, Puná 1815, Aegean 1850; production build).
