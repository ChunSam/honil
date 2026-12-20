# West Asia 500–999 · B06

[Previous](central-500-views.sha256) · [Main islands](west-500-levant.md) · [Anatolia](west-500-anatolia.md)

## Reproduction

Use the pre-intervention bundle for west-500.ts and regional-ledger.ts --batch=2,4. The baseline process loaded before either draft. For a replay with both sets promoted use west-500.ts --replay then west-500-audit.mjs. After archiving the baseline as pre-west-500 and installing replay outputs under the default batch name, repeat regional-ledger.ts --batch=2,4 and west-500-audit.mjs. Rebuild production assets before testing. The original peninsula.ts and peninsula.test.ts corresponding to the draft hash are preserved under pre-west-500 with .txt suffixes. A later experimental pilot-only safeguard retries connected gaps when a trial shoreline separates a sliver. Normal production retains the connectivity assertion. The 490–509 source row switches island rules at 500. The regression test pins both sets of IDs.

## Source and attribution holds

Use both the coast and cross-regional notes for each matching study key. A known port, campaign or commercial route alone does not assign the entire shoreline. Keep every untreated diagnostic on hold. Carry dry references to B07, including inland polities without a local coastal claim.

- Q12544 Q603771 Q229. Apply only the bounded nominal changes above. Retain excluded transition intervals and neighbouring islands for review. Samos remains visibly unassigned opposite Ionia. Check separately at B08.
- Q19083 Q136884 Q177076 Q230 Q173282 Q205466 Q3633213 Q208404 Q199389 Q154816 Q638064 Q2622868 Q3432153 Q5228183 Q837187. [Lazica forts](https://pure.au.dk/portal/en/activities/military-infrastructures-in-south-west-lazica-remarks-on-distribu/), [Bagratids](https://www.iranicaonline.org/articles/bagratids-dynasty/) and [Caspian review](central-500-coast.md) leave the space between inland strongholds and passes undetermined. Preserve the [Hamdanid flag](central-500-frontiers.md) for a joint inland check.
- Q28411 Q203817 Q1108445. [Byzantine conflicts](https://edizionicafoscari.unive.it/media/pdf/books/978-88-6969-590-2/978-88-6969-590-2-ch-20_vSeRIAK.pdf#page=2) and [Rus campaigns](https://www.mfa.bg/upload/113350/samuil-1%2010.pdf#page=3) cannot fix continuous maritime limits during short campaigns and siege states.
- Q26576 Q2816439 Q1990528 Q207044 Q45310 Q12150341 Q273874. [Dabuyids](https://www.iranicaonline.org/articles/dabuyids/), [Ziyarids](https://www.iranicaonline.org/articles/ziyarids/) and [eastern evidence](central-500-coast.md) lack the dated southern Caspian shoreline and estuary controls needed to allocate gaps between competing dynasties.
- Q943191 Q733668 Q83891 Q138803 Q273874. [Lakhmid relations](https://www.iranicaonline.org/articles/lakhmids/), [Carmatians](https://www.iranicaonline.org/articles/carmatians-ismailis/) and [Bahrain](https://www.iranicaonline.org/articles/bahrain-all/) leave the mainland and island limits distinct. Avoid extending a mainland province across channels or inferring control of marshes.
- Q12490507 Q8575586 Q12536 Q726798 Q160307. [Early Islamic ports](https://courses.lsa.umich.edu/israel-palestine/wp-content/uploads/sites/142/2013/12/078.-Elad-146-167.pdf#page=8) and [Gulf settlements](https://www.iranicaonline.org/articles/diaspora/diaspora-vii-persians-in-southern-ports-of-the-persian-gulf/) leave annual transitions, hinterland reach and delta movement unresolved.
- Q449639 Q829356 Q568523 Q139377 Q289577 Q207017 Q140446. [Nubia](https://academic.oup.com/edited-volume/35472/chapter-abstract/303803676), [Red Sea archaeology](https://academic.oup.com/edited-volume/43506/chapter/364132532?searchresult=1) and [Ethiopian chronology](https://eprints.lib.hokudai.ac.jp/dspace/bitstream/2115/71826/1/Ephrem_Telele_Weldegiorgis.pdf#page=53) provide no closed corridor between river kingdoms, trade sites and the Red Sea shore. Check mainland reach and Zagwe dating with Africa.

## Results

[Original](pre-west-500/2-west-asia.json) · [Current](2-west-asia.json) · [All 44 IDs](2-west-asia-coast.csv) · [Per-state comparison](west-500-audit.csv)

105 states, 2,462 parts, 70,125 arcs and 80,638 directed uses (41,928 dry, 13,363 offshore and 25,347 mixed). 116 study keys. 86 distinct observations cover 15,684 edges and 762 windows. Repeating per state yields 938,993 empty, 660,934 full and 46,893 split edges. Zero overlapping. 27,127 exposed windows drop to 24,817. Keep every residual on hold. The 657 island checks and 87 mainland states account for all unfilled area changes beyond 1e-7 km². The 25 affected windows per mainland state cover 24 additions. Window sum and polygon gain agree within 0.001 km². Three affected windows still show exposure in 990. No continuous historical control certified.

883 tests passed. Typecheck, lint, format and all three validations passed after removing an unused binding through a sequence check. Production build contains 208 approved recipes and no drafts. Existing chunk size and unsupported overlay warnings remain. Checked production at 538 with selection, sources and rotation, 499 and 500 on Crete, 830 emirate, 617 excluded coast, 682 Kos, 970 Cyprus and 999 Lesbos. The full frame walk is pending B09.
