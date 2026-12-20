# B06 East Asia 500–999 · missing island promotion

User approved all [12 exact recipes](archipelago-medieval.md). Only reviewed flags changed. Production build after build:data contains 148 reviewed entries and no drafts. 831 tests passed, plus typecheck, lint, formatting and validation with six prior warnings.

Run archipelago-check.mjs. The six independent components are present 366 times in 61 states, with no change to existing parts or new overlaps. Regression checks with east-ce-check.ts --awaji, --yashiro and --kyushu passed 179 applications. Run east-500.ts, regional-ledger.ts --batch=2,0, east-500-contacts.mjs, east-500-windows.mjs and east-500-diff.ts --archipelago against [the baseline](pre-archipelago/2-east-asia.json). Inserting features shifts later shore hit indices, so the comparison reproduces these insertions before comparing unchanged coast edges.

Production at 0.08 checked every target in 709, 710 and rotated in 793. Verified selection in Shikoku 710, Sado 814, Tsushima north 814 and south 999, Iki 814 and Dogo 999. Observed a separate angular gap off the Honshu coast facing Sado in 793, absent at 814. Retain for B06 and B07 frontier research. Other direct views await B09.

366 of 101,220 observations changed from zero fill to the expected owner. All other 100,854 observations matched exactly with zero off-target edge drift. Partial coast exposures remain 20,338 because wholly empty islands never contributed to that count.
