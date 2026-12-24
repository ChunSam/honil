# B06 East Asia 500–999 · omitted islands in two Goryeo overlays

[Eight pending display entries](goryeo-medieval-draft.json) · [before and after](goryeo-medieval.png) · [source assessment and baseline](pre-korean/goryeo-research.md)

Rows show Geoje (3386), Namhae (1065), Jindo (1061) and Ganghwa (1067). Gold is uncovered land. Green is the proposed extent. Gray represents surrounding land without ownership information. Each row has its own scale. The proposed main islands follow the same four Natural Earth masks as the previously approved partial fills. The new proposals add entire components, approximately 1,309.81 km² combined per view. Confidence 1. Historical control and historical shore position remain uncertain.

Each suffix geoje, namhae, jindo and ganghwa has two prefixes. goryeo-983 covers 983–993 (v289 and v290). goryeo-996 covers 996–999 (v292). Require Q28208 and the exact overlay ID. The numeric source row and the mainland replacement recipes are unchanged. 994–995 retain the approved partial fills. The 996 overlay continues into 1000–1009, outside this proposal.

Run archipelago-check.mjs --goryeo with and without --preview, then archipelago-preview.mjs --goryeo. Across 105 states, 12 applications and zero in release. Checks cover the original parts, endpoints, independent masks, exact hashes and no intersections. Rechecked prior Japanese groups and Korean neighbors. Vitest passed 836 tests, including selection, winding, source mismatch and expiration. Build contains 171 approved corrections and excludes all eight pending entries.

Dev browser at 0.08 compared base and preview, selected Geoje in 983, Namhae in 993, Jindo in 996 and Ganghwa in 999 with links. Checked offset views in 983 and 990, rotation in 999 and exclusion in 1000. Other direct views await release and B09.
