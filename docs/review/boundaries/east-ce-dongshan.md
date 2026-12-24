# B06 East Asia 1–499 CE · Dongshan

[Approved preview](dongshan.png) · [Draft](pre-dongshan/draft.json) · [Active rules](../../../data-src/dongshan-islands.json) · [Earlier coast measurements](pre-dongshan/1-east-asia.json) · [Updated](1-east-asia.json)

The user explicitly approved all six rows after preview. Only the reviewed flags changed. Confidence remains 1. See [the source discussion](east-ce-islands.md) for the distinction between administrative history and an inferred display on modern land. Do not backfill intervening states. Prior island and Han mask measurements use the preserved inputs in pre-theory and pre-dongshan under both docs/review/boundaries and coverage/boundaries.

| Recipe            | Inclusive years | States |
| ----------------- | --------------- | ------ |
| han-1-dongshan    | 1–5             | 1      |
| han-30-dongshan   | 30–206          | 17     |
| wu-224-dongshan   | 224–269         | 7      |
| jin-283-dongshan  | 283–416         | 30     |
| song-426-dongshan | 426–478         | 13     |
| qi-480-dongshan   | 480–499         | 4      |

Use Node 26. Under scripts/boundaries run east-ce-check.ts with and without --dongshan. The six new rules add 171.976588 km² of component 1438 per occurrence. Direct gap area is zero. The largest independent area error is below 0.001 m². All remote vertices survive. The earlier 173 applications pass separately. Production check-release-islands.ts found all 31 approved recipes and zero drafts. CI now checks both sets and the bundle. The six existing overlay evidence warnings remain open.

Run east-ce.ts, east-ce-ledger.ts and east-ce-diff.ts --dongshan. The last command validates approval against the saved draft and compares all 964 windows in all 82 states with pre-dongshan. To reconstruct the baseline build with the six reviewed flags set to false in a separate checkout and archive its outputs before rebuilding.

Production preview at 23.67 N, 117.42 E, altitude 0.08. Original and current crops for all six start years. Click on the newly painted southern portion selected the expected country with a Dongshan citation in each case. Drag in 480 retained the fill. In 478 it was active, in 479 and 6 absent. Other years require the B09 camera pass.

79,048 comparisons. 72 direct changes in 1438 lower exposure flags from 15,119 to 15,047. The first byte comparison also flagged 72 paired measurements in 4,234,47. Re-clipping the same mainland window changed the reported area by 1.3643 × 10⁻¹² km² or less and lengths by less than 2 × 10⁻¹² km. The unfilled mainland area still measures 5.271273383 km². Preserve that hold. Require exact ownership, open status, water length and duplicate area. Only these paired mainland observations can differ in six measured fields by less than 2 × 10⁻¹². Keep 78,904 other observations byte-identical. Independently require empty geometric differences for loss of old area, overlap of new fill with the mainland, and intersection of the source island with the mainland.
