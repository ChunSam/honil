# South Asia, CE 1–499 — B08 main island proposal

The [Sri Lankan census department account, page 3](https://www.statistics.gov.lk/statistical%20Hbook/2019/Anuradhapura/Cultural.pdf#page=3) describes a claim of supremacy with interruptions in effective control. The [coast review](south-ce-coast.md) documents the limits of the port evidence. Use confidence 1 for nominal display only. The period boundaries follow the three Cliopatria input rows. They do not date political changes inferred from the modern coastline.

| Preview rule           | Row  | Years   | States |
| ---------------------- | ---- | ------- | ------ |
| anuradhapura-1-lanka   | 519  | 1–77    | 10     |
| anuradhapura-78-lanka  | 1143 | 78–438  | 54     |
| anuradhapura-439-lanka | 1642 | 439–499 | 18     |

[Comparison](south-ce-lanka.png) shows the old and proposed main island at left and right, each paired with a detail from the west, southeast or north in the order above. These are clipped geometry previews. All three proposals add the same 13 slivers totaling approximately 240.55 km² per state. Use only Q5724 part 0 and Natural Earth 3890. Leave the BCE and 500 continuations out of scope.

Run `node scripts/boundaries/east-ce-check.ts --lanka --preview` against the inventory. Check both state endpoints, pin the ring against detailed land, test direct difference and intersection, compare all unrelated fills, exclude neighbouring parts and preserve the water opening around 80.50 E, 9.50 N. The east coast strip 334 remains unassigned in all 82 states. A claim over this separate land component cannot be derived from agreement about the main island alone. The same restriction applies to partial components 3360 and 3363 and the already covered 4600.

Independent preview review by lanka_draft_review supported nominal display. Updated the CE preview expectation that failed during review and reran all 738 tests successfully. Checked the development globe with easternPreview at altitude 0.08 before and after rotation for years 1, 78 and 439. Verified the Korean uncertainty text and source link in the 439 polity panel. The production bundle at proposal time contained the 46 approved rules and excluded all three drafts. This record does not grant user approval or B08 signoff.

The user subsequently approved all three named proposals. The non-preview check covered 10, 54 and 18 states with zero remaining main-island gap. The East Asian comparison now removes only its own four island targets so the 480 comparison retains the Sri Lankan rule on both sides.
