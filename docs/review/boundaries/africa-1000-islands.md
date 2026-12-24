# Africa B08 · 1000–1499

[B07](africa-1000-frontiers.md) · [Initial census](3-africa-replay-census.csv) · [Ten Atlantic changes](atlantic-1000.md) · [Final census](3-africa-atlantic-census.csv) · [Components](3-africa-atlantic-islands.json) · [Remaining warnings](3-africa-atlantic-windows.csv)

148 islands × 69 states. Empty 9,638 unchanged. Partial 239 → 148, full but historically unverified 335 → 426. 116 parts never painted. 3,129 components and 5,565 candidate pairs. Zero conflicts, transfers or theory switches. Smallest participant component 45.938 km², Venetian part 12 at v318. All 69 suppressed French parent inputs match the corresponding [European member checks](3-europe-members.csv). The historical identity of the composite claims remains open.

Use the [owner evidence](africa-1000-coast.md) with the following bins in order. Preserve unassigned land and contested transitions outside the display rules.

- West <−10° (43). Apply the ten reviewed rules only after the transitions. Hold other Cabo Verde islands, Mali and Almoravid contacts. Commercial association alone does not establish the extent of rule.
- Remaining south ≥30° (24). Malta full in 43 states, partial in 26. Cross-check Gozo under the [European replay](3-europe-replay.json). Retain Djerba, Kerkennah and [eastern Mediterranean holds](west-1000-islands.md).
- Remaining west ≥32° (68). Retain the Red Sea and Horn limitations. Evidence for route control does not settle island jurisdiction.
- Remaining 13. Preserve uncertain Gulf of Guinea and Congo margins. No automatic extension of coastal enclaves or early Portuguese coverage.

Run regional-islands.ts and regional-census.ts with --batch=3,6 --island-replay before the Atlantic changes. After promotion run atlantic-1000-check.mjs, atlantic-1000-replay.ts, atlantic-1000-audit.mjs and atlantic-1000-windows.mjs. Repeat regional-frontiers.ts, frontier-evidence.ts, frontier-source.ts, regional-islands.ts and regional-census.ts with --batch=3,6 --atlantic-replay. B09 uses the latter replay. The three B07 outputs are byte identical, reconfirmed by af3_07_review. Only 91 target windows changed. 8,021 exposure flags remain. Twenty browser pairs changed. Recheck La Gomera northeast in B09. Full tests 1,020 passed. Build included 494 approved and zero draft rules, unchanged public data. Existing six overlay and chunk warnings remain.
