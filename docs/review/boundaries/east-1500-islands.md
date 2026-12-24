# East Asia 1500–1799 B08

[Initial census](4-east-asia-replay-census.csv) · [Revised census](4-east-asia-ryukyu-census.csv) · [Group and intersection checks](4-east-asia-ryukyu-islands.json) · [Revised coverage](4-east-asia-ryukyu.json).

Run regional-islands.ts and regional-census.ts with --batch=4,0 --island-replay for the original B06 display and --batch=4,0 --ryukyu-replay for the revision. Run east-1500-cross.mjs. 684 island masks × 76 states, 51,984 observations. 227 masks touched. 36,391 empty, 6,923 partial, 8,670 fully painted. Shape coverage alone cannot certify ownership. 4,673 selected parts including two added Kakeroma occurrences. 7,992 pair checks without positive intersections. Keep the 0.001636 km² 1595 Japanese fragment on the Joseon overlay for B09. No theory switches. 147 Portugal and Spain group suppressions retain member references.

## Changes and replay

- Delegated reviews east4_ryukyu_review (b4bbff0d, [four splits](ryukyu-preview.md)) and east4_outer_review (ac239c9d, [twelve supplements](outer-1500-preview.md)). The second corrects a Kakeroma loss detected during first regional replay. Confidence 1. 313 partial observations now fully painted. 26 Maynila and 10 Tokugawa observations change to Ryukyu including Kakeroma. All other owners preserved. No mainland Manila change. Mask 1044 is Iriomote.
- Reproduce both application scripts after promotion then east-1500-ryukyu.ts and ryukyu-diff.mjs. 18,308 to 17,995 exposure flags. 122 numerical differences outside targets bounded by 3.55e-12. B06 approved again on dd895703. Rerun regional-frontiers.ts, frontier-evidence.ts and frontier-source.ts on the revision. All 89,767 source references and both evidence CSVs match. B07 reapproved. 1,038 suite tests, 9 frontier and 11 island tests passed. Release 572 approved, zero drafts.

## Holds

- Retain shared 15, 16, 5603, 6732, 2861 and 3892 per [coast evidence](east-1500-coast.md) and [frontier review](east-1500-frontiers.md). No automatic Taiwan extension from forts. Hold post-1609 Ryukyu status. Recheck selection, 1609 and dual ownership in B09.
- [Macao land change](https://hkupress.hku.hk/image/catalog/pdf-preview/9789888028498.pdf#page=9) cannot establish the exact early boundaries on 93, 147 or 2861. [Yangtze shoal history](https://www.shcm.gov.cn/zjcm/006001/enterto.html) makes extending to present island 605 unsafe. [Leizhou coast](https://historyzh.sysu.edu.cn/article/2180) needs dated military and evacuation lines before completing 336 and 1038. Recheck 1039 with the Southeast Asia partition.
- Retain all unverified census entries including earlier single-owner periods of supplemented islands. Bounds and date endpoints index observations and do not establish continuous possession. Reconcile 1799/1800 in B10.
