# Europe B09 · 1000–1499

[Census](europe-1000-islands.md) · [Country comparisons](europe-1000-views.csv) · [Image hashes](3-europe-views.json) · [Pixel summary](europe-1000-pixels.json)

Run regional-views.ts --batch=3,5, atlas-server.ts --build-only, regional-atlas.ts --batch=3,5 --capture, regional-verify.ts --batch=3,5 --quiet-audit, europe-1000-verify.ts --batch=3,5 --quiet-audit, europe-1000-report.mjs and europe-1000-loss.mjs. Capture again with --lossless then run europe-1000-loss.py and europe-1000-lines.mjs. Files use the index digest under coverage/boundaries/3-europe/screens and europe-1000-lossless/screens. The comparison removes European contacts, six island masks and mainland gaps while retaining the earlier West Asian display.

262 IDs, 500 years, 69 states, 4,989 appearances, 13,302 components and 2,015,374 outline samples. All 82,902 camera pairs saved (165,804 JPEGs) including 24 locations at three longitudes per state. 6,593 pairs differ. Carry 48,286 exposure links and 73,775 neutral strip flags including repeated views. These are unresolved diagnostics. Lossless replays at 70 positions (140 PNGs) put all 74 outside pixels within 0.878 px of a changed feature edge. 20 still exceed a channel difference of 40. Recheck stroke contrast at B11.

- [Sicily 1139](europe-1000-310-new-1102.jpg), [1279 omission](europe-1000-328-new-1247.jpg) and [Naples 1285](europe-1000-329-new-1280.jpg). The 1279–1284 blank is visible. Retain for timing review.
- [Provence before](europe-1000-358-old-978.jpg) and [after](europe-1000-358-new-978.jpg). The eastern French strip closes. Unresolved western and Ligurian strips remain. See [Tver](europe-1000-358-new-972.jpg) for the simultaneous state.
- [Menorca](europe-1000-361-new-970.jpg). The southwest straight remains in the underlying land mask at frames 969–971. All three longitudes preserve the channel to Mallorca. A physical model revision requires separate evidence.
- [Argos](europe-1000-342-new-1338.jpg), [Thrace](europe-1000-342-new-1341.jpg) and [1407 Anatolia](europe-1000-343-new-1344.jpg). Retain mainland and island gaps and the previous attribution holds. Recheck 1497–1501 before extending any changes.

1,016 tests passed. Added an explicit node:process import to europe-1000-disposition.mjs for lint. Removing its first line reproduces the B06 script digest de059e27, and rerunning it reproduces both CSVs exactly. All other B06 hashes still match. Type, lint, format and data validation pass with six existing warnings.
