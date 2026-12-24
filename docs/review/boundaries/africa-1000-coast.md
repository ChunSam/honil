# Africa B06 · 1000–1499

[Previous approval](europe-1000-views.sha256) · [Scope](3-africa-scope.csv) · [Before](3-africa.json) · [Replay](3-africa-replay.json) · [Owner ledger](3-africa-replay-coast.csv) · [Windows](3-africa-replay-windows.csv) · [Neighbour flags](3-africa-replay-adjacent.csv) · [European cross-check](3-europe-replay.json)

42 IDs, 83 study keys, 1,233 parts, 39,003 arcs and 41,210 references (28,566 dry, 2,910 offshore, 9,734 mixed). 69 states, 65 distinct observations. Across states 17,683 edges per state yield 1,065,343 empty, 141,154 full and 13,630 split, zero overlap. Retain 8,112 exposed windows including the five adjacent occurrences at 4,68,62. No unassigned area is automatically transferred to an adjacent owner.

## Decisions by source ID

- Q449639 Q206789 Q829356 Q140446 Q1139762 Q55502 Q13099593 Q207521 Q202687. Only dry references here. Keep neighbour warnings separate. [Nubian kingdoms](https://smarthistory.org/medieval-nubia-intro/) and [trans-Saharan trade](https://www.metmuseum.org/essays/the-trans-saharan-gold-trade-7th-14th-century) cannot delimit margins.
- Q7903 Q1709337 Q171740 Q588672 Q1183407 Q205718 Q75613 Q5947557 Q199688 Q752662 Q307697 Q582861 Q217196 Q45670 Q970799. The [Maghrib chronology](https://www.metmuseum.org/ko/toah/ht/07/afw.html) does not resolve coastal pockets, strait possessions or discontinuities around Algeciras and Ceuta. Retain disputed [Djerba and Kerkennah](africa-1000-maltese.md). Source rows 2842, 4017 and 4209 describe Barghawata while Q7903 labels Casablanca. Carry the [identity problem](africa-500-coast.md) through 1065 to B10.
- Q160307 Q189545 Q180114 Q282428 Q70972. Keep [West Asian limitations](west-1000-coast.md) for the Nile delta, Sinai, crusader enclaves and Red Sea. Hold moving outlets and the 1220–1226 French reference.
- Q12544 Q3715874 Q188586 Q3932090 Q213638 Q4948 Q939200 Q204920. Only the [six Malta and Gozo rules](africa-1000-maltese.md) are newly applied. [Norman Africa](https://conservancy.umn.edu/server/api/core/bitstreams/b1ec7931-1a7e-4f53-a2e8-3141805fb018/content#page=179) and [European evidence](europe-1000-coast.md) leave contested island, mainland and harbour control unresolved.
- Q2272880 Q184536 Q796583. Retain uncertain Senegal and Atlantic reaches. [Mali trade](https://www.metmuseum.org/essays/the-trans-saharan-gold-trade-7th-14th-century) and [Kongo contacts](https://www.metmuseum.org/exhibitions/listings/2015/kongo/exhibition-galleries) cannot supply a continuous territorial line along the coast.
- Q157727 Q2365048. [Horn of Africa history](https://sahistory.org.za/sites/default/files/archive-files3/roland_oliver_the_cambridge_history_of_africa_vbook4you.pdf#page=153). Keep the port, caravan corridor and upland boundaries unresolved.

## Verification

Before promotion run coast-batch.ts --batch=3,6 and the Maltese preview. After promotion run africa-1000-check.mjs, africa-1000-replay.ts, africa-1000-audit.mjs and africa-1000-windows.mjs. Use --island-replay for subsequent stages. The 43 selected states per region differ only in the named island windows. The remaining states match exactly. Browser samples at both islands matched for six changed pairs, with six unchanged controls. Preserve the European B09 captures as pre-Malta evidence. Verify both islands in African B09 and carry the 1500 transition to B10.
