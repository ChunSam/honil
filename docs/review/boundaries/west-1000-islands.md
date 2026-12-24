# West Asia B08 · 1000–1499

[Initial conflict](pre-west-1000/argos-conflicts.json) · [Combined display fix](west-1000-argos.md) · [Aegean review](west-1000-archipelago.md) · [Production results](3-west-asia-aegean-islands.json) · [Census](3-west-asia-aegean-census.csv)

4,268 components. The smallest active participant part is a remote Mongol component of 38.604 km² at state 323. 9,430 candidate comparisons, zero overlaps, transfers, alternate switches or suppressions. In state 322 the Q63134381 and Q12557 pairing includes 11 local shared arcs and four components collectively. No duplicate polygon. [Khwarazmian chronology](https://www.iranicaonline.org/articles/khwarazmshah/iii-the-line-of-anustigin/) places the end of the empire in 1231 within the 1227–1235 source state. Keep the post-1231 display and exact frontier flagged. No basis for transferring each territory in the same year.

## Scope and holds

353 physical parts × 69 states give 24,357 observations, 22,333 empty, 1,117 partial and 907 full. 316 parts never receive fill. The counts describe coverage. Hold attribution outside approved windows even where the display is full. Apply [the five geographic groups](west-500-islands.md) in the same order by western and southern bounds.

- Two Caspian features. Retain the [changing shoreline hold](central-1000-islands.md).
- 51 remaining features south bound above 30. Keep the [seven earlier island exclusions](west-1000-straits.md) and both [new island exclusions](west-1000-archipelago.md). Do not extend reliance on a mainland or nearby archipelago to Karpathos. Flag the 1407 Anatolian shore and the 1497–1501 row again in Europe and the next era. Gulf part 5540 has two participants in 16 states. Retain both pending local channel evidence.
- 39 remaining features west bound under 45. [Dahlak archaeology](https://unora.unior.it/retrieve/74c25f03-71b3-442c-96ca-f2dba056ca19/redsea_30_Sernicola_Zazzaro.pdf#page=19) supports local maritime activity. No matching local polity and dated coverage of the entire group. Do not absorb it or Farasan into a mainland owner.
- 254 remaining features south bound above 22. [Hormuz](https://www.iranicaonline.org/articles/hormuz-ii/), [Kish](https://www.iranicaonline.org/articles/kish/) and [Bahrain](https://www.iranicaonline.org/articles/bahrain-all/) do not resolve all competing local and regional claims. Hold the Bahrain edge of part 1315, the Qeshm succession and 45 two-participant states on part 3871 by the delta. No assignment by proximity.
- Seven remaining features. [Socotra](https://whc.unesco.org/document/168954#page=58) has a reported Fartak link in the mid-fifteenth century. No matching ID or precise transition in this inventory. Keep it unassigned. No new Masirah claim.

## Replay

Run argos-replay.mjs against the archived B06 and Argos data. Then run aegean-replay.ts, aegean-windows.mjs, regional-frontiers.ts, frontier-evidence.ts, frontier-source.ts, regional-islands.ts and regional-census.ts (batch tools take --batch=3,4 --aegean-replay). Finish with aegean-compare.mjs. The regional.ts change only widens the output suffix type by adding ` | "-aegean"`. Removing that string reproduces the B06 file hash.

[112 island changes](west-1000-aegean-changes.csv) comprise 26 new Samos components and 86 restorations of partial coverage. The [remaining exposures](3-west-asia-aegean-windows.csv) total 17,614, down 86. Empty components have no old exposed line. No change to any other coastal measurement beyond numerical drift below 1e-12. The 77,284 frontier records, pair and diagnostic index and original-point audit remain unchanged. Use the aegean replay in B09. Production contains 440 approved rules and no drafts. Existing overlay warnings remain.
