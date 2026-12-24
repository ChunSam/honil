# B09 South America, 500–999

[B08](sam-500-islands.md) · [Camera inventory](2-south-america-views.json) · [Country ledger](sam-500-countries.csv)

Run regional-views.ts --batch=2,8, atlas-server.ts --build-only, regional-atlas.ts --batch=2,8 --capture, regional-verify.ts --batch=2,8 and sam-500-report.mjs. Originals and references are under coverage/boundaries/2-south-america/screens. Seven tests, typecheck and targeted lint passed.

No regional country in the first 91 states (500–910). The remaining 14 states, v279–292, cover 89 years and 14 country rows. All 336 cameras reuse identical pre/post geometry, including overview, walks, flanks and three longitudes at six contact sites. All trigger the strip heuristic. No change or resolution credit.

Direct inspection at zoom 0.08 in 911 [west](sam-500-279-new-15.jpg), [center](sam-500-279-new-16.jpg) and [east](sam-500-279-new-17.jpg) confirms the angular inland outline. The [final state](sam-500-292-new-13.jpg) retains it. [Part 2761](sam-500-292-new-19.jpg) remains separate. Retain 42 coastal flags, 98 precision holds, absent islands and other coverage gaps for B10.
