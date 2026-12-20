# Worldwide border review

The production timeline covers 5,024 selectable years from 3000 BCE through 2024 CE. The source is [Cliopatria v0.2.2](https://github.com/Seshat-Global-History-Databank/cliopatria/commit/04b4e06bb4cce4f4834a057efbd23d4453619256). This review checks geometry against that version. It does not independently verify historical sovereignty.

## Data and export

Of 12,869 polity rows, 12,867 intersect the timeline. They represent 1,526 identifiers including groupings and appear 45,462 times across 506 epochs. The export keeps each source contour on a common grid of at most one millionth of a degree. Independent simplification previously dropped different points on opposite sides of borders. The old targeted vertex repairs and 32 display cuts are no longer needed.

| Measure                                                          |  Previous | Full contours |
| ---------------------------------------------------------------- | --------: | ------------: |
| Coordinate positions per distinct row, summed with ring closures | 2,407,590 |     3,676,236 |
| Mean epoch bytes                                                 |   112,458 |       230,044 |
| Largest epoch bytes                                              |   272,002 |       596,497 |
| Qualifying default overlap row pairs after cuts                  |     2,004 |           216 |

The input has 3,678,431 positions including closures and repeated points. Run `npm run build:data` and `npm run audit:borders` to compare the complete epoch index, membership, repeated geometries and segments on the export grid. Every nonzero segment survived except 442 traversals that exactly cancel in opposite directions. The mean stays below the 300 KB budget. Regenerating epochs alone now preserves the land, ocean and label assets in the same directory.

## Overlaps and display

- `npm run audit:slivers` measured 522 default and 13 alternative intervals. The [current inventory](full-border-overlaps.csv) includes intersections over 5,000 km² or over 1% of the smaller fill. It has 216 default row pairs across 254 pair-intervals and no qualifying alternative rows. All 216 remain visible in the data. The [earlier review](overlap-remaining.md) explains codes i through iv. Code v marks 36 rows involving seven additional name pairs that overlap in the source. No territory was reassigned. Smaller overlaps and gaps can remain.
- The globe rounds short corners only where two ordinary base fills traverse exactly the same two edges in opposite directions. Both sides use the same curve. Cut points stay within 0.06° of the corner and within 46% of either adjoining edge. The renderer skips junctions, nearby unrelated edges, group members with parent outlines, explicit overlays and independently styled lines. The curve is a visual approximation. Source lookups keep the original coordinates. Straight borders and some stair steps remain, especially in the 2024 northeast Asia view.
- `node scripts/remaining/check-junctions.ts` processed all 535 merged views. Across those views 30,159 feature instances received display curves. No pair exceeded 1 m² of intersection inside 125–130° E and 33–38.5° N before or after display processing. The worldwide overlap inventory uses the geographic polygons before rounding.
- `npm test -- tests/shared-borders.test.ts tests/border-display.test.ts` checks shared curves, narrow channels, changing neighbours and the rendered triangle perimeter at Korean junctions and two central European enclaves. Extra collinear samples reduce gaps where triangulation previously bridged holes. No historical overlay recipe changed. Six existing overlay evidence warnings remain.

## Production preview

Each row shows the same location at altitude 0.08. The middle column isolates the export change. The final column includes the display and enclave fixes. Wheel zoom and rotation were also exercised over central Europe in 1815. Browser coverage is sampled. Other regions and years were checked programmatically.

| Year and location   | Previous                                               | Source contours                                      | Final                                                |
| ------------------- | ------------------------------------------------------ | ---------------------------------------------------- | ---------------------------------------------------- |
| 538 Korea           | ![538 Korea before](borders/538-before.jpg)            | ![538 Korea after](borders/538-after.jpg)            | ![538 Korea final](borders/538-final.jpg)            |
| 1750 central Europe | ![1750 central Europe before](borders/1750-before.jpg) | ![1750 central Europe after](borders/1750-after.jpg) | ![1750 central Europe final](borders/1750-final.jpg) |
| 1815 central Europe | ![1815 central Europe before](borders/1815-before.jpg) | ![1815 central Europe after](borders/1815-after.jpg) | ![1815 central Europe final](borders/1815-final.jpg) |
| 2024 East Africa    | ![2024 East Africa before](borders/africa-before.jpg)  | ![2024 East Africa after](borders/africa-after.jpg)  | ![2024 East Africa final](borders/africa-final.jpg)  |
| 2024 northeast Asia | ![2024 northeast Asia before](borders/2024-before.jpg) | ![2024 northeast Asia after](borders/2024-after.jpg) | ![2024 northeast Asia final](borders/2024-final.jpg) |

## Coast and mesh follow-up

The earlier export check missed the 1818 Seto Inland Sea defect. An intact outline can still be triangulated incorrectly. A historical coastline can also cross the more detailed Natural Earth land mask. The earlier screenshots above predate this follow-up.

- `npm run audit:shores` processed 535 merged views with 45,760 feature instances and 1,524 displayed identifiers, including overlays. This count uses the visible fills after group and overlay processing. The 1,526 identifiers above refer to the source export. Display adjustments affected 18,839 instances across 699 identifiers. The audit samples outer edges against the detailed land tiles every 0.0125° or less. Total sampled length over land on changed features decreased from 707,739 to 695,208 angular degrees, counting repeated views and inland boundaries. This is a diagnostic and cannot measure historical accuracy or count missing islands.
- The fit uses a stable overview mask at both zoom levels. Only exterior segments between water endpoints are candidates. Short land crossings are sampled outward toward water with a bounded displacement of at most 0.13°. A nearby border can veto the adjustment. Reviewed overlays, parent outlines, inland endpoints and original lookup geometry remain unchanged. Neutral islands outside the source outline and some strips of unassigned mainland remain visible. No historical claim was added.
- `npm run audit:mesh` constructs the renderer's triangle caps for 18,828 distinct polygons across the same 535 views. It checks exposed edge midpoints on detailed land for deviations over 0.015° from the contour, excluding edges shorter than 0.03° and longitude jumps over 180°. A fixed spacing pass flagged 1,320 polygons. Refinement around nearby contour vertices and interior samples reduced that to [10 candidates at five locations](mesh-candidates.csv). At each reported midpoint two collinear edges cover the same span locally. The mesh joins an inner ring to an outer one at those locations. The check does not cover sub-threshold artifacts, whole pixels, or every camera angle.
- The Korean junction check with the new display geometry passed all 535 views at 1 m² tolerance. All 565 tests passed. The production preview was checked at the reported coordinates and at five other year/location combinations. The [1407 view](borders/aquileia-1407.jpg) still shows neutral strips along the Adriatic where the original landward boundaries fall outside the fitting rules.

| View                                                             | Production preview                                |
| ---------------------------------------------------------------- | ------------------------------------------------- |
| 1818 Seto Inland Sea, 34.431981° N, 133.531981° E, altitude 0.08 | ![1818 Seto Inland Sea](borders/seto-1818.jpg)    |
| 2024 same camera                                                 | ![2024 Seto Inland Sea](borders/seto-2024.jpg)    |
| 538 Korea                                                        | ![538 Korea](borders/korea-shore.jpg)             |
| 1260 Habsburg lands                                              | ![1260 Habsburg lands](borders/habsburg-1260.jpg) |
| 1407 Aquileia                                                    | ![1407 Aquileia](borders/aquileia-1407.jpg)       |
| 1815 central Europe                                              | ![1815 central Europe](borders/germany-shore.jpg) |
