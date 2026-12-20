# R1 · 1800–1913 · coast

Status: changed after the first R1 review (CHANGES REQUESTED, findings 5, 6 and 9). Awaiting re-review. Nothing here is approved.

## Change

1. `fitsWholeCoast` runs the B05 coast fit for 1800–1913, as before.
2. New: coast detours. `scripts/build-coast-detours.ts` finds bare land that touches exactly one country and the sea, is at least 1.2 km and under 12 km thick, and replaces that part of the country's outline with a path along the real coast. A path is kept only if it does not cross itself, covers no other country (0.02 km²), and adds the bare ground within 2 km² + 2 %. Extra bare ground inside a closed lagoon may come along, up to 1.5 times the gap, when nobody paints it. Each gap keeps up to four paths, from loose to exact; when two detours cross across a narrow channel the tighter one is used. `src/data/coast-detours.json` (5,111 paths, about 300 kB compressed) loads only for 1800–1913. `applyCoastDetours` runs last in `shoreFit`, and not while a theory is shown.
3. Detours also apply to overlay rows. Korea in 1911–1913 is drawn by the reviewed overlay, and its coast left 27 strips. The recipe is unchanged; only the drawn outline follows the coast.
4. The audits now walk every displayed state (`scripts/boundaries/states.ts`), including those that start inside a source epoch (finding 2).

## Checks (`node scripts/boundaries/period-gaps.ts 1800 1913`)

Blank land at least 1.8 km wide (3 px at altitude 0.08) that is not a wholly blank island:

| State       | One country, under 12 km | One country, 12–40 km | Several countries, under 12 km |
| ----------- | ------------------------ | --------------------- | ------------------------------ |
| 1818 before | 576 (review count)       | 25                    | 166                            |
| 1818 now    | 11, 431 km²              | 47                    | 60, 5,739 km²                  |
| 1913 now    | 11, 391 km²              | 24                    | 81, 6,584 km²                  |

Over the whole period 24 distinct one-country strips under 12 km remain. The causes: two detours that still cannot both fit across a narrow channel (6), a gap whose ends do not meet the outline (3), size checks at Gallipoli and elsewhere, and slivers next to an island. The list is in `coverage/boundaries/gaps-1800-1913.json`.

Land that the fit stops painting (finding 6): 2 places remain, Puná 1811–1821 (106 km², now drawn blank in both versions on screen) and Cook Inlet 1828–1845 (97 + 8 km²). Usedom, Chile and the Canadian Arctic are fixed by detours.

`period-fit.ts`: no new overlap between countries above 1e-6 km², except Honduras / British Mosquitia 1846–1860 (1.2 km²) and Spanish Florida / USA 1814 (0.26 km²), both under 1.8 km wide. Same-country overlaps: Q71084 in 1809 (1.0 km²).

## Open for the user (rule 3)

- Strips that touch several countries: no evidence says whose they are.
- One-country ground 12–40 km thick: for example the interior of Ezo, Creek land in Georgia and the Orinoco delta. The source may leave it blank on purpose.

Views before (left) and now (right): [Adriatic 1818](adriatic-1818.jpg), [Mediterranean 1912](mediterranean-1912.jpg), [Dardanelles 1913](dardanelles-1913.jpg), [Korea 1912](korea-1912.jpg).
