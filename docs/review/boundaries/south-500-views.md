# South Asia 500–999 · B09

[Country comparisons](south-500-views.csv) · [frame ledger hashes](2-south-asia-views.json) · [pixel checks](south-500-pixels.json) · [evidence and holds](south-500-islands.md)

## Reproduction

With Node 26 and the B08 production assets, run regional-views.ts --batch=2,2, atlas-server.ts --build-only and regional-atlas.ts --batch=2,2 under scripts/boundaries. Start the atlas on port 4280. Use regional-verify.ts --batch=2,2, south-500-verify.ts --batch=2,2 and south-500-report.mjs. Before removes only the two Lanka rules, ten regional display cuts and South Asian B06 and B08 vertex restorations for this era. Both versions use identical years, theories, neighbours and cameras with labels hidden. All 105 states have different geometry and use paired images.

Under coverage/boundaries/2-south-asia/screens, index.json identifies the capture directory by SHA-256. Look up state and overview in the CSV, then open state-mode-camera.jpg (mode old or new). Use countries.json for each component's overview, walk and flank references. Comparisons.json and ledger.json record pairs and neutral strip flags respectively. A flagged frame can contain a neighbour or intentionally unassigned land. Carry those flags with the B06–08 holds.

For all JPEG flags outside the active Lanka boxes, run south-500-loss.mjs and start regional-atlas.ts --batch=2,2 --lossless on port 4281. After the PNG pairs finish, run python3 south-500-loss.py and node south-500-lines.mjs to compare pixel centres with projected edges of changed features.

## Findings

105 states, 560 year and theory combinations, 46 identifiers, 1,347 country appearances, 1,867 components, 904,312 outline samples and 9,250 exposure links. All 27,839 camera positions have both views (55,678 captures). Neutral strips occur in 18,731 positions including repeats and adjoining unassigned ground.

3,286 pairs show a channel change above 40. All 204 Lanka checks register in all three views. Among 1,022 other checks, 352 register in none, 225 in one, 190 in two and 255 in three. Small alignment changes require B08 geometric tests. The prior Southeast Asia contact is included for regression.

- Lanka north [before](south-500-188-old-205.jpg) and [after](south-500-188-new-205.jpg). The northwestern coastal sliver contracts, with offshore islands still distinct. Hold the mainland gap and the 990 transition.
- 546 [before](south-500-197-old-207.jpg) and [after](south-500-197-new-207.jpg), 602 [before](south-500-205-old-232.jpg) and [after](south-500-205-new-232.jpg). Duplicate outlines recede. Large unassigned spaces remain.
- Delta [before](south-500-205-old-250.jpg) and [after](south-500-205-new-250.jpg), Chandra and Pala [before](south-500-280-old-202.jpg) and [after](south-500-280-new-202.jpg). Preserve the eastern gaps pending evidence.
- 980 [before](south-500-288-old-206.jpg) and [after](south-500-288-new-206.jpg), 990 [before](south-500-290-old-221.jpg) and [after](south-500-290-new-221.jpg). Double lines reduced. The stair-step wedges north of the junction remain unresolved. Repeat at 1000 and B10.

34,093 JPEG flags outside the Lanka boxes across 86 states received 3,276 PNG captures. The initial stroke-only projection flagged 773 at least one pixel away, including 14 with a nonzero PNG delta. Measuring against both the cap and stroke leaves 672. Of these 662 have identical PNG pixels. The remaining ten (v208 and v209, delta 22, RGB 175/210/118 to 153/198/128) fall inside both original features 2162 and 1978 and only 1978 after the Tibet and Kamarupa cut, verified by projecting the rings. All 27,857 PNG deltas above 40 in this sample are within 0.884 px of a changed edge. This tests the JPEG flags only. Recheck edge contrast at B11.

877 tests passed with typecheck, lint, formatting and overlay, event and review validations. Keep B06–08 holds open.
