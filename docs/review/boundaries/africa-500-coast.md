# Africa 500–999 · B06

[Previous review](europe-500-views.sha256) · [Initial ledger](pre-africa-500/2-africa-coast.csv) · [Final ledger](2-africa-coast.csv) · [State hashes](2-africa.json) · [Gozo replay](2-europe-replay.json) · [Malta decision](africa-500-maltese.md)

24 assigned IDs, 74 study keys, 1,019 parts, 39,590 arcs, 41,808 references (27,886 dry, 3,075 offshore, 10,847 mixed). 105 states and 84 observations. Repeated counts on 17,683 edges total 1,703,284 empty, 137,993 full, 15,438 split, zero overlap. Keep 9,258 exposed occurrences in 780 windows. Counts per owner can include the same opening. Empty land does not establish sovereignty.

## Scope of holds

For each ID apply the following decision to every study key and exposed window in the ledger except the two approved masks. The [source rows](https://github.com/Seshat-Global-History-Databank/cliopatria/blob/04b4e06bb4cce4f4834a057efbd23d4453619256/cliopatria.geojson.zip) are preserved. Broad regional chronologies and commercial links do not establish local boundaries.

- Q449639 Q829356 Q568523. [Nubian kingdoms](https://smarthistory.org/medieval-nubia-intro/). Dry references only. Do not extend Nile territories to the Red Sea.
- Q10416611 Q12544 Q83891 Q12490507 Q8575586 Q12536 Q726798 Q160307. [Egypt](https://artistproject.metmuseum.org/toah/ht/06/afe.html) and [Maghrib](https://artistproject.metmuseum.org/toah/ht/06/afw.html). Hold competing coastal transitions, delta evolution and desert margins. The large nominal Q12490507 opening at 4,20,68 cannot be filled from the chronology. Exclude Tunisian islands pending separate review.
- Q229 Q603771. Keep [previous bounded work](west-500-coast.md) with all excluded years. Q603771 is the Emirate of Crete in source row 2945, missing Korean label. Q118780154 in 870–910 and subsequent Q160307. [870 transition](https://www.um.edu.mt/library/oar/bitstream/123456789/53512/1/The_Arab_conquest_of_Malta_in_870.PDF#page=1). Do not extrapolate Byzantine affiliation or decide later settlement from the main island.
- Q1709337 Q5448100 Q189570 Q940123 Q431575 Q207600 Q171740. [Maghrib maritime networks](https://books.openedition.org/pup/pdf/13842#page=14) and [regional chronology](https://artistproject.metmuseum.org/toah/ht/06/afw.html). Q1709337 is Nekor in source row 2848. Hold the unresolved coastal and inland wedges at [35°N, 0.17°W](europe-500-255-new-692.jpg). The previous overlap removal retains the Rustamid trace for display. Evidence for port access does not supply a boundary across the residual. Keep the Q940123 and Q431575 contacts in 4,0,72 and 4,0,71 open. No transfer to a nearby dynasty.
- Q7903. Row 2842 names the Barghawata but links Casablanca, reflected in the CSV. [Encyclopédie berbère](https://journals.openedition.org/encyclopedieberbere/pdf/1294#page=2) discusses the Atlantic confederation. Hold the identity mismatch across 793–1014 and do not infer city territory or a modern coast from it. Flag for B10.
- Q206789 Q140446. [Sahel trade](https://resources.metmuseum.org/resources/metpublications/pdf/The_Art_of_Africa_A_Resource_for_Educators.pdf#page=15) and [Zagwe chronology](https://www.persee.fr/doc/ethio_0066-2127_2010_num_25_1_1412?pageId=T8_191). Both dry only. The apparent Zagwe start in 947 is particularly uncertain. No extension to the sea.

## Reproduction

Start with the old island rules disabled in an isolated checkout. Run coast-batch.ts --batch=2,6 and archive the coverage directory and report plus ledger under pre-africa-500. Follow the linked draft study. After approval run africa-500-check.mjs, africa-500.ts and europe-500.ts in sequence. Place the African replay directory and report at 2-africa, retain 2-europe-replay separately and run regional-ledger.ts --batch=2,6 then africa-500-audit.mjs. Compare the European replay to the prior frozen B09 baseline. Across 81,900 African and 214,830 European windows, only 69 observations of Malta and 69 of Gozo change. Each eligible state adds one separate Gozo part. Carry cross-region component and camera rechecks to B08–09. Earlier B09 records remain pre-Malta evidence. No release clearance.

Single-worker suite 920 tests, typecheck, lint, format and overlay, event and review checks passed. Six prior unsupported-share warnings remain. Data and release builds passed, 252 reviewed rules, zero drafts. Existing chunk warning remains.
