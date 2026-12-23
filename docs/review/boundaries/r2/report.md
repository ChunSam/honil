# R2 · 1946–2024 · report for review

Status: technically approved by the first independent review (2026-12-21, commit 6cfdd8a) and approved by the user on 2026-12-21.

Update, 2026-12-23: R4 changed the output of this period after approval (held islands, coasts whose fit had been rejected, joined pieces, rebuilt paths and patches). The numbers below are those at approval. See [held-islands.md](../held-islands.md).

R2 reuses the R1 tools unchanged. Nothing in R1's output changed: the first 5,111 detour paths, the first 426 patches and the 52 R1 states are byte-identical to commit 6df7f3e.

## Change

1. `src/data/fit-periods.ts` lists the checked periods, 1800–1913 and 1946–2024. The coast fit (`fitsWholeCoast`), the detour loader and the island-group loader use it instead of a fixed 1800–1913 test. Tests: `tests/coast-period.test.ts`.
2. `scripts/build-coast-detours.ts` and `scripts/build-coast-patches.ts` walk every displayed state of both periods. `src/data/coast-detours.json` now holds 6,298 paths (1,187 new) and 500 patches (74 new), 26 new states. It is 483 kB compressed (was 368 kB) and still loads only when a fitted year is shown; the default year is 476, so the first load is unchanged.
3. No island groups were added for R2. Islands without a checked source stay as the source draws them. (Corrected in R4: the coast fit does paint many such islands. See [held-islands.md](../held-islands.md).)

## Checks

Blank land at least 1.8 km wide (3 px at altitude 0.08), not a wholly blank island (`node scripts/boundaries/period-gaps.ts 1946 2024`):

| State | One country, under 12 km, before → now | One country 12–40 km | Several countries, under 12 km | Lost   |
| ----- | -------------------------------------- | -------------------- | ------------------------------ | ------ |
| 1946  | 3,343 → 12                             | 57                   | 102                            | 22 → 0 |
| 1973  | 3,391 → 9                              | 53                   | 81                             | 25 → 0 |
| 2000  | 3,273 → 9                              | 37                   | 92                             | 22 → 0 |
| 2024  | → 9                                    | 37                   | 94                             | 0      |

"Before" is with the coast fit on and no detours or patches. The 16 distinct one-country strips left all have an edge on a 4° tile line (northern Canada, the Panama Canal Zone, Tornio, Karelia, the Turkish–Bulgarian coast, the Caucasus coast 2014–2024, Iran 1946, Java–Bali 1946, eastern Cuba 1958–1959); as in R1 the patch builder joined each with its neighbouring tiles and rejected the result as 12 km or thicker or touching several countries. Checked on 2026-12-22 from the gap list: across the tile line each one meets blank land that is wider than 12 km or touches a second country. List: `coverage/boundaries/gaps-1946-2024.json`.

`period-fit.ts 1946 2024`: 17 entries.

- New overlap between countries: British Africa / Kingdom of Egypt at Alexandria, 1946–1949, 8.9 km². The source already overlaps the two there (118 km² in 1946); the fit carried both outlines to the same shore. In the browser the enclave looks the same before and after ([view](egypt-korea.jpg), top two rows).
- Island overlaps between different countries: all under 1e-5 km² (Borneo, Sinai, Dalmatia), the same kind as in R1.
- Same country: Norway 1946 and 1992, 1.28 km² seam between two of its own pieces. Not visible.

Overlaps between countries in the 200-place sample ([places](samples.json), [overlaps](overlaps.json)): 116, 9 at least 1.8 km wide, all in the source (Berlin sectors over the GDR in 1973, the Kuwait–Saudi neutral zone 1946–1947, the Suez Canal zone 1946–1949).

Captures: 211 of 279 countries change outline ([list](countries.json)). 422 views before and after at 1366×800 (production builds of 6df7f3e and this change): no land became blank or sea; 3 colour changes (British Africa 1946, Northern Cyprus 1976, Georgia 1992) are the hover tint, checked by eye. Close views: [Egypt and Korea](egypt-korea.jpg) (Alexandria 1946 and 1948, Korea 1950 and 2000; 동해 and 독도 labels unchanged), [wide views](wide-views.jpg) (Aegean 2000, Norway 1992, Southeast Asia 1970, Caribbean 1960).

1,066 tests, types, lint and format pass.

## Known limits

- Filled square holes inside one country (Spain, Ireland and others) keep the source's thin square outline. Cosmetic. Whether R1 has the same was not checked.

- As in R1 (rule 3 as amended on 2026-12-21): strips touching several countries and one-country ground 12–40 km thick stay blank without ownership evidence.
- Overlaps from the source (Berlin, neutral zone, Suez, Alexandria) are drawn as the source draws them.
- Inland borders and attributions follow the source.

## Reproduce

```
node scripts/build-coast-detours.ts    # 63 min
node scripts/build-coast-patches.ts    # 60 min
node scripts/boundaries/period-gaps.ts 1946 2024
node scripts/boundaries/period-fit.ts 1946 2024
node scripts/boundaries/period-samples.ts 1946 2024
node scripts/boundaries/period-countries.ts 1946 2024
npx vite build
```
