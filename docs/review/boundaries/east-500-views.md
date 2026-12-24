# East Asia 500–999 · B09

[Country comparisons](east-500-views.csv) · [frame ledger hashes](2-east-asia-views.json) · [pixel checks](east-500-pixels.json) · [evidence and holds](east-500-islands.md)

## Reproduction

Use Node 26 and the production data. Under scripts/boundaries run regional-views.ts --batch=2,0, atlas-server.ts --build-only and regional-atlas.ts --batch=2,0. Start the browser atlas on port 4274. Run regional-verify.ts --batch=2,0, east-500-verify.ts and east-500-report.mjs. The atlas uses the production renderer with labels omitted. Before hides the 76 interval rules and skips the 114 restored node entries. Keep the same year, theory, neighbours, camera, relief setting and coastline in each pair. The source file for v188 starts at 500 and v292 stops here at 999.

Under coverage/boundaries/2-east-asia/screens, index.json identifies the capture directory by SHA-256. Open state-mode-camera.jpg using the CSV state and overview columns and mode old or new. For a part's overview, full walk and flanks use countries.json by state and ID. The pairs and neutral-strip flags are in comparisons.json and ledger.json. A changed frame can include a neighbouring country. The flags include intentionally unassigned land. Carry them with the B06–08 holds. No claim of historical verification from these flags.

## Findings

105 states, 61 IDs, 966 country appearances, 2,192 components, 964,403 outline samples and 20,198 exposure links. All 30,838 camera positions have both versions. All 1,393 island applications register changes above 40 in at least one channel on all three views. Of 216 restored node occurrences, 63 have no such change, 76 have one, 44 have two and 33 have three. These are frame differences and can include nearby geometry. For subpixel corrections rely on the B08 geometric replay.

- Zhoushan [before](east-500-188-old-186.jpg) and [after](east-500-188-new-186.jpg). Keep the adjacent estuary and smaller islands open. Tang junction [before](east-500-221-old-258.jpg) and [after](east-500-221-new-258.jpg). No visible triangular gap at this scale.
- Shikoku [before](east-500-232-old-282.jpg) and [after](east-500-232-new-282.jpg). Awaji and Shikoku are separate across the strait. Tsushima [before](east-500-292-old-317.jpg) and [after](east-500-292-new-317.jpg). Geoje [before](east-500-292-old-335.jpg) and [after](east-500-292-new-335.jpg). The Korea Strait remains open.

The first pass flagged 188,787 pixels beyond the island boxes. Adding disjoint islands converted a Goryeo replacement polygon to a multipolygon and bypassed its confidence 1 dashed path. Five regression cases failed before the fix. Restore the same mainland path and draw each supplement separately with the same evidence style. The production 996 Ganghwa selection showed Goryeo and survived rotation. No change to polygon geometry, intervals, sources or confidence.

Only v289, v290 and v292 contain this overlay with supplements. The archived index and measurements are in pre-stroke. For that historical rerun east-500-retest.mjs produced the three-state plan for regional-atlas.ts --batch=2,0 --stroke on port 4276. All 1,029 baseline frames matched byte for byte. The --join pass linked the retest with unchanged states into the new index, changing 268 images. Fresh reproductions can run the final full plan directly.

Run east-500-loss.mjs then regional-atlas.ts --batch=2,0 --lossless on port 4275. Use east-500-loss.py with Pillow and east-500-lines.mjs to measure the residual 1,086 flagged pixels against original and revised edges.

96 states and 838 camera pairs (1,676 PNGs) produced 680 differences above 40 at the identical pixel. All 1,086 JPEG flags are within 0.886 pixel of an old or new edge on a modified feature. Keep the subpixel edge differences for B11. The 11,774 visibly changed JPEG pairs include ordinary sampling changes. Six earlier overlay warnings remain open. Automated comparison covers every camera. Direct visual inspection was sampled and does not settle the historical gaps.
