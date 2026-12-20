# B06 East Asia 500–999 · Jeju promotion

User approved all three [preview recipes](jeju-medieval.md). Only reviewed flags changed. After build:data and build the release check counted 114 approved and zero drafts. east-ce-check.ts --jeju verified 89 applications including endpoints and exclusions, with zero missing area and no intersections with other parts. The Zhoushan check passed 97 applications again. All 824 tests, typecheck, lint, formatting and validations passed with six previous warnings.

Production at 0.08 checked 500, 681, 682, 747, 748, 935, 936 and 999. The 682–747 source gap is preserved. Checked 676 with Daedong at longitude 125.85 and Yeseong at 127.25. Clicked the island in 500, 748 and 936 and verified Tamna, Unified Silla and Tamna respectively with the AKS Jeju link. The full atlas awaits B09.

Run east-500.ts, regional-ledger.ts --batch=2,0, east-500-contacts.mjs, east-500-windows.mjs and east-500-diff.ts --jeju using [baseline](pre-jeju/2-east-asia.json) and coverage/boundaries/pre-jeju. Default diff replays the previous Zhoushan change.

89 of 101,220 window observations changed. All 101,131 non-target records match exactly, with zero drift in unaffected edge comparisons. Exposures fell from 20,794 to 20,705. This approval covers only the Jeju correction.
