# B10–B12 · whole map · report for the final review

Status: R1–R4 are technically approved. The first final review, of commit 4ca5042, asked for changes. The second look, at 63e4a6f, accepted them except one held islet, İç Ada, which had been mistaken for Strongili. That is corrected here, with the names of two other held islands, and waits for a last check.

## B10 · joins between periods

- In the fitted periods, 1500–2024, no displayed ring crosses itself, holes included, in any of the 179 states. Until the final review `period-fit.ts` tested only the outer rings that the fit had changed, and it missed the ones in the Mughal Empire, the Holy Roman Empire and Franz Josef Land; it now tests every ring. Before 1500 three crossings remain in the approved display (Scandinavian minor kingdoms, 523–792, twice; Polonnaruwa, 1072–1235). None is visible.
- The display before 1500 did not change: the drawn coordinates of all 331 states before 1500 (default theories) are byte-identical to the approved version (commit 67c9aec).
- `period-gaps.ts` counts no blank land in 1500–2024 that the source paints.
- The joins showed two faults that the period reviews had missed: coasts left grey by a rejected fit, and lines between pieces of one country. Both are fixed: [held-islands.md](held-islands.md#also-corrected). The final review found more such lines in 1800–1913; they are fixed as well.
- Changes at the period joins 1499/1500, 1799/1800 and 1913/1914 that come from where approved rules start or end are listed as known limits in the [R4 report](r4/report.md#known-limits).

## Results by period

The plan asks for counts of what was rebuilt, held, failed or not checked. Work before 1500 was approved per period and region; from 1500 it was approved per period.

| Period       | Regions                                 | Result                                                                                                                       |
| ------------ | --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| 3000 BC–1499 | 35 of 44 period and region pairs        | Checked, approved with places held for lack of evidence. The places are counted in the [plan table](../boundary-rebuild.md). |
| 3000 BC–1499 | 9 of 44 (South America, Oceania, polar) | The data has no country there.                                                                                               |
| 1500–1799    | East Asia, coast to islands             | Approved with held places (`east-1500-*`), then covered by R4.                                                               |
| 1500–2024    | All, R1–R4                              | Coasts rebuilt on the detailed shore. Inland borders and attributions follow the source and were not rebuilt.                |

- **Failed:** 94 coast calculations of 1000–1499 Europe failed. The approved review left these places out of the correction ([list](3-europe-ring-holds.csv)).
- **Not checked one by one:** the painted islands in [painted-islands.csv](painted-islands.csv) against sources; the captures of R1–R4 beyond those that each report names.
- **Known limits:** each period report lists them ([R1](r1/report.md), [R2](r2/report.md), [R3](r3/report.md), [R4](r4/report.md)). This is not a map whose every border has been proven.
- **Ulleungdo** has Korea's colour from 1800 to 1945 and is grey before 1800 and from 1946 to 2024. The source leaves it blank in all years; the approved island groups end in 1913, and Japanese-ruled Korea keeps it to 1945. This is a gap in the data, not a statement about ownership. **Dokdo** is labelled 독도 in every year but its label has a neutral marker, and a click there names no country.
- **Blank strips left** at least 1.8 km wide, lowest and highest count in any one state. Rule 3 leaves several-country strips and one-country ground of 12–40 km blank for lack of evidence. The narrower one-country strips are held islands or pieces of wider blank land that a 4° tile line cuts:

| Period    | Several countries | One country, 12–40 km thick | One country, under 12 km | No country | Painted by the source, blank now |
| --------- | ----------------- | --------------------------- | ------------------------ | ---------- | -------------------------------- |
| 1500–1799 | 60–108            | 29–50                       | 6–15                     | 600–736    | 0                                |
| 1800–1913 | 61–96             | 24–51                       | 2–5                      | 319–600    | 0                                |
| 1914–1945 | 86–162            | 26–54                       | 5–14                     | 269–321    | 0                                |
| 1946–2024 | 87–129            | 33–50                       | 15–19                    | 265–266    | 0                                |

## B11 · screens and speed

- The CI workflow has 82 commands. On this version 81 pass, including 1,110 tests. The other one, `npm run validate:reviews`, fails on purpose until the user approves the recipe named at the end of this report.
- Six screen sizes (360×740, 390×844, 844×390, 1024×768, 1366×800, 1138×955): selection, search, compare, playback, theories, layers, sidebar and share links work. One fault was found and fixed: the error text in the play settings floated over the form.
- Compare opened and closed 20 times: memory 69, 71, 71 MB. 180 year changes: memory is flat after the first 60.
- The seven fixed views of the plan (1818 southern France, southern Italy and the Seto Inland Sea; 2024 Seto Inland Sea and north-east Asia; 538 Korea; 1815 central Europe) were captured again. The grey coast strips and old lines reported for 1818 are gone. In 2024 some Seto islands are grey, because the approved island groups end in 1913.
- The 507 period files average 225 KB. The goal is at most 300 KB.
- The first load on a slow network takes 54 s (56 s before).
- Longest task of a year change, four runs each on an idle machine: 256–278 ms in 1700, 264–270 in 1818, 331–360 in 1930, 400–441 in 1942, 338–352 in 2024. A second task of 147–344 ms follows. Joining the island groups made 1818 up to 20 ms slower. The 200 ms goal is missed. The next step would be to move the drawing work off the main thread.

## B12 · checks that had to change

| Check                      | Change and reason                                                                                                                                                            |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ci.yml`                   | `audit:inventory` runs before the tests, because some tests read the file it writes. No command was removed.                                                                 |
| `control.ts`               | It assumed that displayed rings equal source rings. Seven approved recipes change them, so each difference must now belong to one of these recipes, with an exact row count. |
| `yan-preview.mjs`          | It knew one approved omission. It now expects both, each in its own years.                                                                                                   |
| `check-release-islands.ts` | It skips `held-islands.json`, which is not a recipe and has no review state. Any other unknown file still stops it.                                                          |
| Source audits              | They apply the corrections of the names swapped in 1895–1897 and of three spikes before they compare with the source.                                                        |
| `slivers.sha256`           | New hash after those corrections. 537 frames, 0 pairs and 0 changes.                                                                                                         |
| `tests/slivers.test.ts`    | With the original vertices the two outlines of 750 BC already meet without an overlap, so the test now expects no overlap before clipping either.                            |
| `classify.ts`              | The base files now keep every source vertex, so four overlaps that the source already had rose above the threshold. They are registered for review, not cut.                 |
| `shared-borders.test.ts`   | Matches edges by position with a tolerance of 1e-5 degrees, because the mesh stores 32-bit numbers.                                                                          |
| `validate-overlay.ts`      | Knows the new anchor kind `island`, a whole island from the pinned Natural Earth land.                                                                                       |

The summaries `0-europe.json`, `0-south-asia*.json`, `0-southeast-asia*.json` and `0-west-asia*.json` were regenerated. They were out of date before this work. For Europe that was confirmed by a run at commit 67c9aec; for the other three regions it is an assumption.

## Going back

Rehearsed in a separate copy, starting from `main` at adcb0de. `$SQ` is the merge commit and `$OLD` is the commit before it on `main`.

- **Everything:** `git revert --no-edit $SQ`.
- **Only the coasts and borders**, keeping documents and styles:

```
git diff --binary --no-renames $SQ $OLD -- . ':!docs' ':!src/style.css' ':!.prettierignore' | git apply --index
```

Then commit, `npm ci`, `npm run build:data`, `npm run format:check`, the tests and the build. The audits of this work, such as `npm run audit:inventory`, go away with it.

A clean build reproduces all 896 files of `public/data/`.

## Open before a merge

- The user has not approved the changed recipe `nazi-germany-raster-1936`, and `npm run validate:reviews` fails until then. Without it, Germany and Greece overlap by 47.4 km² near Euboea in 1936–1940, and the sentence about 1936–1944 must leave the About page and `docs/licenses.md`.
