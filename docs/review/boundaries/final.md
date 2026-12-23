# B10–B12 · whole map · report for the final review

Status: draft. R4 waits for its third review, and the final review has not started.

## B10 · joins between periods

- In the fitted periods, 1500–2024, `period-fit.ts` finds no crossing or inverted ring in any displayed state.
- The display before 1500 did not change: the drawn coordinates of all 331 states before 1500 (default theories) are byte-identical to the approved version (commit 67c9aec).
- `period-gaps.ts` counts no blank land in 1500–2024 that the source paints.
- The joins showed two faults that the period reviews had missed: coasts left grey by a rejected fit, and lines between pieces of one country. Both are fixed: [held-islands.md](held-islands.md#also-corrected).
- Changes at the period joins 1499/1500, 1799/1800 and 1913/1914 that come from where approved rules start or end are listed as known limits in the [R4 report](r4/report.md#known-limits).

## B11 · screens and speed

- The CI workflow has 82 commands. On this version 81 pass, including 1,103 tests. The other one, `npm run validate:reviews`, fails on purpose until the user approves the recipe named at the end of this report.
- Six screen sizes (360×740, 390×844, 844×390, 1024×768, 1366×800, 1138×955): selection, search, compare, playback, theories, layers, sidebar and share links work. One fault was found and fixed: the error text in the play settings floated over the form.
- Compare opened and closed 20 times: memory 69, 71, 71 MB. 180 year changes: memory is flat after the first 60.
- The first load on a slow network takes 54 s (56 s before).
- Longest task of a year change, measured on a busy machine: 267 ms in 1818, 357 in 1930, 438 in 1942, 350 in 2024. The 200 ms goal is missed. The next step would be to move the drawing work off the main thread.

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
