# B06 East Asia 500–999 · Goryeo additions

After the [exact preview](goryeo-medieval.md) and independent review b2386614, the user delegated individual decisions through B12. Accepted all eight additions under that delegation at confidence 1. There was no individual user vote on these eight. The changed data consists of their reviewed flags. [Source assessment](pre-korean/goryeo-research.md) records the limited evidence and identifies the separate replacement sources.

Node 26. The production date test failed before promotion. After promotion, 836 tests passed along with typecheck, lint, format, overlay, event and review checks with the prior six warnings. build:data, build and check-release-islands.ts yielded 179 reviewed entries and zero drafts. Run archipelago-check.mjs --goryeo to check all 105 states including the 12 applications. The four prior partial checks passed all 140 applications.

Production at 0.08 selected Geoje in 983, Namhae in 993, Jindo in 996 and Ganghwa in 999. All four displayed Goryeo with the four citations. Checked 982 and a shifted 990 Geoje view, 994 Namhae, 995 Jindo and rotation of Ganghwa in 999. Ganghwa remains empty in 1000, which must be addressed in the 1000–1499 batch together with the remaining three islands through 1009. Other direct checks await B09.

Reproduce with east-500.ts, regional-ledger.ts --batch=2,0, east-500-contacts.mjs, east-500-windows.mjs and east-500-diff.ts --goryeo against [the previous state](pre-goryeo/2-east-asia.json).

All 12 intended empty observations changed. Other 101,208 results match exactly with zero off-target drift. The count of partial gaps remains 20,198 since fully empty islands are counted separately.
