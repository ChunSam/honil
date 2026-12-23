# B10–B12 · whole map · report for the final review

Status: draft. R1–R4 are technically approved. The final review has not started.

## B10 · joins between periods

- In the fitted periods, 1500–2024, `period-fit.ts` finds no crossing or inverted ring in any displayed state.
- The display before 1500 did not change: the drawn coordinates of all 331 states before 1500 (default theories) are byte-identical to the approved version (commit 67c9aec).
- `period-gaps.ts` counts no blank land in 1500–2024 that the source paints.
- The joins showed two faults that the period reviews had missed: coasts left grey by a rejected fit, and lines between pieces of one country. Both are fixed: [held-islands.md](held-islands.md#also-corrected).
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

## B11 · screens and speed

- The CI workflow has 82 commands. On this version 81 pass, including 1,103 tests. The other one, `npm run validate:reviews`, fails on purpose until the user approves the recipe named at the end of this report.
- Six screen sizes (360×740, 390×844, 844×390, 1024×768, 1366×800, 1138×955): selection, search, compare, playback, theories, layers, sidebar and share links work. One fault was found and fixed: the error text in the play settings floated over the form.
- Compare opened and closed 20 times: memory 69, 71, 71 MB. 180 year changes: memory is flat after the first 60.
- The seven fixed views of the plan (1818 southern France, southern Italy and the Seto Inland Sea; 2024 Seto Inland Sea and north-east Asia; 538 Korea; 1815 central Europe) were captured again. The grey coast strips and old lines reported for 1818 are gone. In 2024 some Seto islands are grey, because the approved island groups end in 1913.
- The 507 period files average 225 KB. The goal is at most 300 KB.
- The first load on a slow network takes 54 s (56 s before).
- Longest task of a year change, four runs each on an idle machine: 260–278 ms in 1700, 245–264 in 1818, 330–342 in 1930, 401–433 in 1942, 332–349 in 2024. A second task of 142–333 ms follows. The 200 ms goal is missed. The next step would be to move the drawing work off the main thread.

## B12 · checks that had to change

| Check                      | Change and reason                                                                                                                                                            |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ci.yml`                   | `audit:inventory` runs before the tests, because some tests read the file it writes. No command was removed.                                                                 |
| `control.ts`               | It assumed that displayed rings equal source rings. Seven approved recipes change them, so each difference must now belong to one of these recipes, with an exact row count. |
| `yan-preview.mjs`          | It knew one approved omission. It now expects both, each in its own years.                                                                                                   |
| `check-release-islands.ts` | It skips `held-islands.json`, which is not a recipe and has no review state. Any other unknown file still stops it.                                                          |
| Source audits              | They apply the correction of the names swapped in 1895–1897 before they compare with the source.                                                                             |
| `slivers.sha256`           | New hash after that correction. 537 frames, 0 pairs and 0 changes.                                                                                                           |

The summaries `0-europe.json`, `0-south-asia*.json`, `0-southeast-asia*.json` and `0-west-asia*.json` were regenerated. They were out of date before this work. For Europe that was confirmed by a run at commit 67c9aec; for the other three regions it is an assumption.

## Going back

Rehearsed in a separate copy. Tag the last commit before the merge as `before-merge`; `$SQ` is the merge commit and `$OLD` is the commit before it.

- **Everything:** `git revert --no-edit $SQ`.
- **Only the coasts and borders**, keeping documents and styles:

```
git diff --binary --no-renames $SQ $OLD -- . ':!docs' ':!src/style.css' | git apply --index
git restore --source=$OLD --staged --worktree -- $(git diff --name-only --diff-filter=M $OLD $SQ -- 'docs/review/boundaries/*.json')
```

Then commit, `npm ci`, `npm run build:data`, `npm run audit:inventory`, the tests and the build.

A clean build reproduces all 896 files of `public/data/`.

## Open before a merge

- The user has not approved the changed recipe `nazi-germany-raster-1936`, and `npm run validate:reviews` fails until then. Without it, Germany and Greece overlap by 47.4 km² near Euboea in 1936–1940.
