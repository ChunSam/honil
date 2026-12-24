# South Asia 500–999 · B06

[Prior gate](sea-500-views.sha256) · [Source members](2-south-asia-coast.csv) · [Exposure register](2-south-asia-windows.csv) · [Overlap decisions](south-500-preview.md)

## Reproduction and repairs

Use Node 26. Run scripts/boundaries/south-500-nodes.mjs, south-500-preview.mjs, south-500.ts, regional-ledger.ts --batch=2,2 and south-500-windows.mjs. Source row and arc references are in coverage/boundaries/2-south-asia/states.json. The scan script is an auxiliary bounding-box diagnostic, including nearby features. It does not define the denominator.

The first audit stopped at state 188 in Kutch. See [draft manifest](south-500-preview.sha256) and [delegated decision](log.md). The draft manifest predates promotion, the switch to production tests, the Bengal junction and removal of the unused input. The image and measurements reproduce unchanged. The release bundle contains 184 approved rules and no drafts. Both sides of all three contacts showed the uncertainty note at maximum zoom in development. The exposed strip along southern Kutch remains open.

The second stop at 205, mainland window 24 (0.001192 km² duplicated), came from a quantized Gauda–Maukhari contact. Require the exact original segment and a point strictly inside it within 1e-14 degrees of its line. Rows 2108 and 2112 now share the point at 87.752577 E, 21.725885 N. A regression failed before restoring the point. At zoom 0.08 in 602 both sides select correctly and the estuary stays open after rotation. Hold the narrow coastal wedge and wider southwestern gap.

Near 68.54832 E, 23.69746 N the polygon library could not close a ring with endpoints differing by about 1e-14 degrees. Only on this closure error, measure the gap by subtracting original fills from the mask directly. Check the area balance, keep the duplicate test and pass the same uncovered geometry to the shore distance calculation. A second regression caught re-clipping in that calculation. Neither fallback changes the browser geometry.

## Evidence

- Makran and Sind. [Debal and Mansura](https://pjhc.nihcr.edu.pk/wp-content/uploads/2020/10/9-Debal-and-Mansura-The-Historical-citiesDr.F.A.Khan_.pdf#page=1) and [Indo-Iranian geography](https://www.iranicaonline.org/articles/india-ii-historical-geography/) help locate the regional frontier. City evidence cannot place each branch of the Indus or distinguish local rulers and suzerains on the intervening shore.
- Kutch and Gujarat. [Coastal evolution](https://www.tandfonline.com/doi/abs/10.1080/17445647.2023.2167617), [archaeology](https://www.ancientportsantiques.com/wp-content/uploads/Documents/PLACES/IndOc-Gulf/Gujarat-Gaur2011.pdf#page=19) and the [preview sources](south-500-preview.md) give different kinds of evidence. Keep the modern mask as a display reference. No dated boundary justifies extending a single medieval ruler across the tidal flats.
- Konkan and the peninsula. [Port geography](https://egyankosh.ac.in/bitstream/123456789/73902/1/Unit-12.pdf#page=14) and [Pallava monuments](https://whc.unesco.org/en/list/249) supply dated coastal anchors. They do not settle the shoreline between ports or give continuous control across the Kalabhra, Pandya and Chola transitions. Keep the southern gaps open.
- Bengal and Odisha. [Gauda](https://en.banglapedia.org/index.php/Shashanka) and [Tamralipta and Samatata](https://egyankosh.ac.in/bitstream/123456789/99941/1/Unit-14.pdf#page=18) cannot settle which delta channels bounded each polity as port activity shifted. Keep the geometry repair separate from the historical question.
- Sri Lanka. [Mantai excavation](https://www.cambridge.org/core/journals/antiquity/article/spice-and-rice-pepper-cloves-and-everyday-cereal-foods-at-the-ancient-port-of-mantai-sri-lanka/57A710C9438E73D78C21494A9E99A1E7) and [earlier nominal mask](south-ce-lanka.md). The original 240.55 km² shortfall returns in 500 and continues after row 1642 changes to 2146 in 617. Reassess 3890 at B08. Keep effective control and adjacent islands unresolved.

## Population and cross-checks

The [owner register](2-south-asia-coast.csv) includes 46 IDs across 105 states, 1,433 source parts, 48,914 arcs and 56,316 references (39,248 dry, 4,630 offshore and 12,438 mixed). There are 112 research keys. The 18 entries with zero offshore and mixed references stay in the inland queue. This includes Q1479952 whose inland edge still contributes to 27 exposure windows. Review those with the Konkan evidence. The geometric classification alone does not settle control.

- Sind and Makran include Q83891, Q12490507, Q8575586, Q12536, Q45310, Q5636647, Q12150341 and Q249578. Gujarat and Kutch include Q6737189, Q26576, Q5324 and Q18211496.
- Peninsula and western Deccan include Q466803, Q2572901, Q1501306, Q1395011, Q844910, Q856691, Q6806806 and Q14624218. Bengal and the eastern deltas include Q11774, Q12448145, Q17076645, Q216895, Q6398879, Q668412 and Q5032034. Q5724 covers the Sri Lanka case. These evidence groups are non-exclusive geographically. Review all corresponding regional keys, including distant components.

Run south-500-gaps.mjs for [raw two-owner union diagnostics](south-500-gaps.json). At zoom 0.08 in 860 both sides of the Sind contact select correctly. A small neutral patch is also visible after rotation in 922 and at the 926 transition. The two original source outlines already enclose about 29.70 km² of unassigned space near 69.13 E, 24.69 N and a second much smaller opening. Diagnostic rounding to 9 and 10 decimals changes aggregate area by less than 0.000181 km². Do not fill either on proximity alone. No corresponding closed hole in the Bengal subset, which does not exclude open coastal gaps.

The [earlier signals](pre-sind/south-500-contacts.json) cover 860–935. Rows 3033, 3543 and 3558 each supply the same five original junctions on 3065. The 15 entries represent five distinct positions. Only collinear original points are restored. No historical claim is added. The separate Samanid contact at 3065/3514 belongs in the broader overlap analysis.

Run south-500-contacts.mjs, format its JSON and run south-500-diff.mjs against the retained pre-sind observations. The reverse check covers 7,281 coast edges in 341 windows across 83 observations. The [20 repeated signals](pre-sind/south-500-contacts.json) drop to [zero](south-500-contacts.json). [17 of 28,303 results](south-500-changes.json) differ at window 4,137,47 alone. The largest absolute fill change is under 0.000010 km². Keep 9,356 exposure records open, including repeated observations. Per-owner counts can share windows.

864 tests, typecheck, lint, formatting, overlay, events and review checks passed. The data and production builds completed. Six existing unsupportedShare warnings, multiple-parent notices and the bundle size warning remain.
