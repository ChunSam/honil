# B09 Africa, 500–999

[Prior review](africa-500-islands.sha256) · [State inventory](2-africa-replay-views.json) · [Country ledger](africa-500-countries.csv) · [Edge audit](africa-500-edges.json) · [JPEG](africa-500-pixels.json) · [PNG](africa-500-loss.json)

## Scope

The post-Djerba census covers 105 states (560 year and theory references), 24 IDs, 753 country and state rows and 4,502 components. The 32,422 cameras include overviews, walks with 881,518 boundary samples, flanks and 5,670 fixed checks at 18 contacts. Country rows can share views. There are 55,495 JPEGs including separate baselines for 23,073 views in 69 states. The other 36 states use identical geometry. The baseline removes only the active Byzantine changes for Malta, Gozo and Djerba. The earlier six-region replay is linked in [B08](africa-500-islands.md).

## Direct inspection at 0.08

- [535](africa-500-194-new-209.jpg), [536 before](africa-500-195-old-224.jpg), [536 after](africa-500-195-new-224.jpg), [869](africa-500-263-new-331.jpg), [870](africa-500-264-new-227.jpg). Gozo changes separately from Malta. Malta's tiny difference needs the segment check. Gaps around Sicily outside the approved interval remain unresolved.
- [601](africa-500-204-new-253.jpg), [602 before](africa-500-205-old-250.jpg), [602 after](africa-500-205-new-250.jpg), [west](africa-500-205-new-249.jpg), [east](africa-500-205-new-251.jpg), [646](africa-500-218-new-303.jpg), [647](africa-500-219-new-289.jpg). Djerba stays separate. The adjacent coast and other islands still have gaps. No inference of conquest from the display cutoff.
- The Oran wedge persists in 793 from [west](africa-500-254-new-335.jpg), [center](africa-500-254-new-336.jpg) and [east](africa-500-254-new-337.jpg). Hold the [Atlantic identity conflict](africa-500-254-new-339.jpg) for B10 and retain the [Nile delta](africa-500-292-new-258.jpg) gaps through 999. All 9,258 exposed windows, 29,847 strip flags and earlier historical holds remain open. Flags can overlap and do not assign land.

## Reproduction

Use Node 26 under scripts/boundaries. Run regional-views.ts --batch=2,6 --island-replay, atlas-server.ts --build-only, regional-atlas.ts --batch=2,6 --island-replay --capture then regional-verify.ts --batch=2,6 --island-replay. Read coverage/boundaries/2-africa-replay/screens for plans, images and ledgers. Run africa-500-report.mjs, africa-500-pixels.ts, africa-500-loss.mjs and africa-500-edges.mjs. Repeat regional-atlas.ts with the same flags plus --lossless then run python3 africa-500-loss.py from the repository root using the script path.

All segment changes fit the island extents. 1,634 JPEG hashes changed, 1,547 passed the difference threshold and 1,532 triggered the interior check. No above-threshold change outside the active projected boxes with ten pixels of JPEG padding.

All 1,634 replay pairs changed in RGB. Ten of 28 additional setup pairs also changed. No residual outside active island rectangles padded by two pixels across all 1,662 pairs. Format the three generated JSON results with Prettier. Single-worker suite 934 tests passed.
