# B06 East Asia 500–999 · three Japanese main islands

The user approved all [six proposals](japan-medieval.md). Only reviewed flags changed. Node 26 build:data and build succeeded. The release check counted 136 approved entries and no drafts. Run east-ce-check.ts separately with --awaji, --yashiro and --kyushu. All 61, 61 and 57 applications passed with no new intersections and maximum numerical area error below 0.001 m². 827 tests, typecheck, lint, formatting and validation passed with the prior six warnings.

Checked production at zoom 0.08 before and after 710 for Awaji and Yashiro and 724 for Kyushu. Checked all three across 792 and 793 and rotated east in 814 and west in 999. Verified selection and source links on Awaji in 710, Shimabara in 724 and Yashiro in 814. The remaining views await B09.

Run east-500.ts, regional-ledger.ts --batch=2,0, east-500-contacts.mjs, east-500-windows.mjs and east-500-diff.ts --japan against [baseline](pre-japan/2-east-asia.json) and coverage/boundaries/pre-japan.

179 target fills changed, reducing exposures from 20,517 to 20,338. Component 5598 has 57 clipped measurements with numerical differences below 3e-12 km or km² and exact ownership and duplicates. Run kyushu-neighbor.mjs to independently intersect that mask with the symmetric difference of pre/post country polygons. All 57 intersections were empty. The other 100,984 observations match exactly. Unaffected edge drift below 1e-12.
