# Southeast Asia 500–999 · B09

[Country comparisons](sea-500-views.csv) · [frame ledger hashes](2-southeast-asia-views.json) · [pixel checks](sea-500-pixels.json) · [evidence and holds](sea-500-islands.md)

## Reproduction

With Node 26 and the B08 production assets, run regional-views.ts --batch=2,1, atlas-server.ts --build-only and regional-atlas.ts --batch=2,1 under scripts/boundaries. Start the atlas on port 4278. Use regional-verify.ts --batch=2,1, sea-500-verify.ts --batch=2,1 and sea-500-report.mjs. Before removes the Bali correction and the regional B08 changes. Both versions use identical years, theories, neighbours and cameras with labels hidden. For unchanged geometry retain a single new image.

Under coverage/boundaries/2-southeast-asia/screens, index.json identifies the capture directory by SHA-256. Look up state and overview in the CSV, then open state-mode-camera.jpg (mode old or new). Use countries.json for each component's overview, walk and flank references. Comparisons.json and ledger.json record pairs and neutral strip flags respectively. A flagged frame can contain a neighbour or intentionally unassigned land. Carry those flags with the B06–08 holds.

For all JPEG flags outside the Bali boxes, run sea-500-loss.mjs and start regional-atlas.ts --batch=2,1 --lossless on port 4279. After the PNG pairs finish, run python3 sea-500-loss.py and node sea-500-lines.mjs to compare pixel centres with projected edges of changed features.

## Findings

105 states, 560 year and theory combinations, 27 IDs, 982 country appearances, 2,312 components, 547,208 outline samples and 9,740 exposure links. 24,148 positions include 6,932 matched pairs and 17,216 single captures, totalling 31,080 images. The neutral detector flagged 19,845 positions. These are repeated observations, not distinct defects.

390 paired frames have channel differences above 40. All 26 Bali checks register on all three views. Of 370 mainland checks, 258 register on none, 93 on one, 10 on two and 9 on three. Use B08 geometry to evaluate subpixel differences. All 212 flagged pixels outside the Bali boxes were checked with 364 lossless captures across 19 states. 44 still exceed 40. All 212 are within 0.850 px of a changed feature edge (207 in v197–210 and five in v278–282). Keep edge antialiasing under B11 review.

- Funan and Champa [before](sea-500-197-old-185.jpg) and [after](sea-500-197-new-185.jpg), [coast before](sea-500-198-old-201.jpg) and [after](sea-500-198-new-201.jpg), [later before](sea-500-207-old-203.jpg) and [after](sea-500-207-new-203.jpg). Thin neutral wedges remain under the B08 hold.
- Chandra and Pala [before](sea-500-278-old-274.jpg) and [after](sea-500-278-new-274.jpg). Retain the unassigned eastern ground. Recheck in South Asia and B10.
- Bali [before](sea-500-280-old-244.jpg) and [after](sea-500-280-new-244.jpg). The Java triangle is gone and the strait remains open. Review the 1000 transition in the next era.

852 tests passed along with typecheck, lint, formatting and overlay, event and review validations. Revisit neighbouring views after all regional changes at B10.
