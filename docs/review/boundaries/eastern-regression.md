# Eastern Mediterranean · BCE cross-region checks

The user approved all five [previewed rules](pre-africa/draft.json). Only the five review flags changed. Keep [the initial survey](pre-africa/0-africa.json), [the historical review](africa-coast.md) and [the pre-change patch](pre-africa/restore.patch) together. Use the patch on a copy with the saved regional summaries for historical manifest checks. For draft validation restore the draft JSON and use only the [draft test patch](pre-africa/draft.patch).

With Node 26, rebuild data and the production bundle. Run eastern-check.ts and roman-check.ts under scripts/boundaries. All 59 dated eastern applications passed alongside the earlier 210. The area gain matches the missing portion of each main island. No new self-crossing, overlap with another component or unrelated polygon edit. A separate mesh check compared cap and outline positions and indices on all 751 unchanged sibling components. All matched.

On the local production build at 1280 × 720, clicks at altitude 0.08 on western Cyprus selected the Ptolemies in 291 BCE, the Republic in 50 BCE and Empire in 27 BCE. Western Crete selected the Republic in 50 BCE and Empire in 27 BCE. Both islands were rotated, zoomed out and back in. Neutral coastal bands on the Greek and Anatolian mainland remain evidence holds.

## Earlier cameras

Run roman-regression.ts --eastern-regression, atlas-server.ts --build-only and regional-atlas.ts --eastern-regression. Start the local browser capture on port 4235. Run roman-regression.ts --eastern-regression --check. The comparison retains the western Roman corrections on both sides, strips only eastern marks for the prior image and restores the last decisive zoom for frames in the coast transition range. The image source for older regions includes the latest Roman regression where available.

14,718 camera pairs, plus 107 zoom preparation pairs. The 29,650 captures use index e86d2070571983789d28a300f2c31345033acb90a5e7a01a429ba4ce2994cc05. Local report SHA-256 572ddde5e077e2f8b75a2f6a7664e690602e04f43b9a7162a9ed22df40101d33.

| Region                 | Compared | Changed |
| ---------------------- | -------: | ------: |
| East Asia              |        3 |       0 |
| Southeast Asia         |        3 |       0 |
| South Asia             |      768 |     128 |
| Central and North Asia |      618 |     106 |
| West Asia              |    7,622 |   1,414 |
| Europe                 |    5,704 |     810 |

No channel difference above 40 outside the eligible island projection boxes with ten pixels of padding. The historical baseline comparison flagged [45 isolated pixels](pre-africa/drift.json). Each record stores region index, state, original frame, paired frame, camera, pixel coordinates, maximum channel difference and current RGB equality. All 45 were identical between current before and after. Retain historical rendering differences for B11. This does not establish their cause.

## Earlier regional ledgers

Rebuilt west.ts and europe.ts, then regional-frontiers.ts and regional-islands.ts with --batch=0,4 and --batch=0,5. Compare the summaries to the pre-africa directory. The source use ledgers and both B07 outputs are byte-identical. Both regions have 52 changed display signatures. West Asia has changes to two physical islands (59 observations and 59 components), with exposures going from 16,983 to 16,970. Europe retains 21,620 exposures and all 116,282 physical island observations, with 38 sibling component changes. No overlap in 7,200 and 5,665 pairs respectively. All previous evidence holds outside the five rules still apply.
