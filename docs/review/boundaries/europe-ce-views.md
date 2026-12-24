# B09 Europe 1–499 CE

[Prior approval](europe-ce-islands.sha256) · [Screen inventory](1-europe-views.json) · [Pixel checks](europe-ce-pixels.json)

Run regional-views.ts --batch=1,5, atlas-server.ts --build-only and regional-atlas.ts --batch=1,5. Start the browser on 4252. The test page saves each frame locally and resumes after each group of 14,500 files. Run regional-verify.ts and europe-ce-pixels.ts with --batch=1,5. The original captures and per-country indices are under coverage/boundaries/1-europe/screens. The baseline isolates six Italian and Balearic islands through 438, the peninsula through 475, Burgundy in 443–450 and nine Greek islands throughout. Earlier West Asia changes remain in both versions.

The 82 states span 499 years. The plan covers 781 country views and 4,048 constituent parts with 913,751 boundary samples. Each of the 37,660 cameras has a before and after view. Twenty-one fixed locations at three longitudes contribute 5,166 comparisons.

Retain 25,393 coastal flags, 85,233 inland precision holds and the Italian source gap in 476–499 for B10. See [coastal research](europe-ce-coast.md), [inland evidence](europe-ce-frontiers.md) and [island holds](europe-ce-islands-baseline.md). No historical confidence upgrades. The 802 tests, types, lint, formatting, overlay, event and review checks passed with six existing unsupportedShare warnings.

## Selected visual checks

The complete run uses automated comparisons. The following pairs received additional direct inspection.

| View          | Before                           | After                            | Observation                                                            |
| ------------- | -------------------------------- | -------------------------------- | ---------------------------------------------------------------------- |
| 1 Naxos       | [old](europe-ce-106-old-312.jpg) | [new](europe-ce-106-new-312.jpg) | Island fringe filled, surrounding holds retained                       |
| 1 Messina     | [old](europe-ce-106-old-357.jpg) | [new](europe-ce-106-new-357.jpg) | Both coasts meet the water without closing the strait                  |
| 154 Balearics | [old](europe-ce-123-old-128.jpg) | [new](europe-ce-123-new-128.jpg) | Menorca fringe corrected                                               |
| 283 North Sea | [old](europe-ce-138-old-16.jpg)  | [new](europe-ce-138-new-16.jpg)  | Angular source boundaries remain                                       |
| 378 Biscay    | [old](europe-ce-154-old-340.jpg) | [new](europe-ce-154-new-340.jpg) | Unverified coastal gap retained                                        |
| 426 Cyclades  | [old](europe-ce-169-old-384.jpg) | [new](europe-ce-169-new-384.jpg) | Off-centre islands and unresolved neighbouring gaps                    |
| 443 Burgundy  | [old](europe-ce-172-old-476.jpg) | [new](europe-ce-172-new-476.jpg) | Existing visible fill retained, underlying duplication removed per B08 |
| 450 Burgundy  | [old](europe-ce-173-old-476.jpg) | [new](europe-ce-173-new-476.jpg) | Same disposition at the end of the interval                            |
| 451 Burgundy  | [old](europe-ce-174-old-483.jpg) | [new](europe-ce-174-new-483.jpg) | Next source state retained                                             |
| 476 Messina   | [old](europe-ce-181-old-447.jpg) | [new](europe-ce-181-new-447.jpg) | [Source gap](europe-ce-transition.md) retained                         |
| 443 Biscay    | [old](europe-ce-172-old-356.jpg) | [new](europe-ce-172-new-356.jpg) | Maximum off-mask residual case                                         |
| 480 Balearics | [old](europe-ce-184-old-421.jpg) | [new](europe-ce-184-new-421.jpg) | Later owner kept                                                       |

## Diagnostics

520 year and theory entries. 35,251 strip flags are image diagnostics. 15,333 JPEG hashes differed and 15,060 had changes above 40 channel levels including 14,897 with interior flags. All 2,214 Greek contacts changed above that threshold. The initial projected boxes with ten pixels of JPEG tolerance flagged 37 pixels in 35 views.

Run europe-ce-loss.mjs and regional-atlas.ts --batch=1,5 --lossless on 4253. Run europe-ce-low.mjs, python3 scripts/boundaries/europe-ce-loss.py and python3 scripts/boundaries/europe-ce-halo.py. Replay covers all 35 flagged pairs and 273 lower-amplitude pairs plus two identical setup pairs. [PNG results](europe-ce-loss.json) and [per-pixel residuals](europe-ce-low.json) use a one-pixel tolerance on the projected boxes. 208 pairs have a total of 573 residual pixels, at most ten in a frame, peak channel change 52. Each touches a high contrast edge with at least 90 levels of range in a 3 by 3 neighbourhood. Keep these rendering differences on the B10 ledger. The samples include the maximum case and all five browser restart locations.

Run europe-ce-edges.mjs and format the four report JSONs with Prettier. [Edge comparison](europe-ce-edges.json) reproduced both geometry hashes in all 82 states. It compares undirected segments by feature against the source and fitted island extents, Italian mask and Burgundy bounds. Eight states each have two segments crossing the northwest Italian mask limit. Both share the exact same collinear portion outside the box with opposite count changes. All other changed segments fall inside the boxes. This checks for remote geometry changes independently of the rendering diagnostics. Locality within the boxes relies on the B06 and B08 geometry checks.
