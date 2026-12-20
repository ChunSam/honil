# B06 East Asia 500–999 · offshore release

User approved [all eleven proposed entries](offshore-medieval.md) after preview review. Only their reviewed flags changed. After build:data and build, check-release-islands.ts found 159 approved and zero draft entries. All 833 tests, typecheck, lint, format and validators passed with six prior warnings.

Run archipelago-check.mjs --offshore against all 105 states (322 applications), and without the flag for the prior 366. At zoom 0.08 the production browser compared the six islands across 709/710, 747/748 or 805/806 as applicable. Picked Shodoshima in 710, both Amakusa islands in 748, Yakushima and Tanegashima in 793, and Hirado in 806. Checked Amakusa rotation in 748 and offset views in 814 and Hirado in 999. Other direct views await B09.

Run east-500.ts, regional-ledger.ts --batch=2,0, east-500-contacts.mjs, east-500-windows.mjs and east-500-diff.ts --offshore against [the baseline](pre-offshore/2-east-asia.json).

322 of 101,220 window observations changed from empty to the intended owner. The other 100,898 matched exactly. No off-target drift. The partial exposure count remains 20,338 as these were wholly empty islands.
