# West Asia B06 · 1000–1499

## Disposition by source ID

Each [study key](3-west-asia-coast.csv) inherits the owner's group. Only named corrections in the linked ledgers change display. Hold every remaining exposed [state and window](3-west-asia-windows.csv). Presence in a window does not prove ownership of its land.

- Q449639 Q829356 Q140446 Q5228183 Q2622868 Q232806 Q187684 Q1386189 Q1324889 Q400290 Q1734616 Q1264808 Q1069959 Q195972 Q1209822. Dry references only in this region. No shore intervention. Check inland in B07.
- Q12544 Q12560 Q4948 Q174306 Q213638 Q178897 Q178913 Q181254 Q420759 Q43048. [Thrace and Argos](west-1000-preview.md), [Mediterranean islands](west-1000-straits.md) and [Anatolia](west-1000-anatolia.md). Preserve transition holds, foreign ports and contested margins. Recheck European components in the next region.
- Q975405 Q846670 Q335088 Q717112 Q941887 Q2410637 Q2096678 Q1400572 Q1469100 Q1968654 Q373988 Q2261321. [Aegean principalities](https://escholarship.org/content/qt1k61d921/qt1k61d921.pdf#page=126) and [Aydın chronology](https://islamansiklopedisi.org.tr/aydinogullari). Neither resolves contact lines between ports. Hold the Anatolian coastal margins including Cilicia.
- Q160307 Q837187 Q1760404 Q55502 Q235030 Q272033 Q189545 Q180114 Q12536 Q282428. [Crusader states](https://www.cambridge.org/core/books/abs/geography-technology-and-war/twelfth-and-thirteenth-centuries-the-crusader-states/DA3244B529BC962292C0149B263B9B12). Settlement and port evidence does not delimit continuous control or reconstruct delta mouths.
- Q207017 Q2364248 Q1411866 Q230385 Q1884830 Q2132267 Q207521 Q157727 Q2365048 Q2342941. [Red Sea navigation](https://www.cambridge.org/core/journals/journal-of-global-history/article/plague-of-egypt-crossing-the-red-sea-the-arrival-and-focalisation-of-plague-in-the-southern-red-sea-region-in-the-1430s/0A8597370B89C9BC8A34D41873EAC76B). Keep maritime routes separate from land claims, especially around Aden and the straits.
- Q138803 Q273874 Q12229205 Q11938308 Q3818611 Q13639109 Q1067513 Q866716 Q877670 Q4116181. [Gulf ports](https://www.iranicaonline.org/articles/diaspora/diaspora-vii-persians-in-southern-ports-of-the-persian-gulf/). Merchant presence cannot assign islands, tidal channels or overlapping tributary zones.
- Q638064 Q154816 Q154667 Q1760473 Q2029317 Q2907860 Q2195101. Keep the [Caspian level restriction](central-500-coast.md) and retain source limits along the Black Sea where coastal settlements lack dated hinterland boundaries.
- Q249578 Q3708255 Q3708094 Q486918 Q199443 Q63134381 Q12557 Q178084 Q79965 Q1931074 Q1089675 Q2553863 Q644979 Q324470 Q484195 Q555994. Apply the [Central Asian evidence limits](central-1000-coast.md) to steppe, Iranian and transregional claims. Hold seasonally occupied margins and changing river outlets.

## Scope and replay

[Scope](3-west-asia-scope.csv) covers 90 IDs, 217 study keys, 69 states, 2,193 parts, 61,036 arcs and 77,284 references (51,766 dry, 8,019 offshore, 17,499 mixed). 16 tiles, 65 observations. Of 15,684 edges per state, 702,466 empty, 347,599 full, 32,131 split and zero overlaps across states. 762 windows per state yield 17,700 outstanding exposures and 19,445 local participants. No outgoing adjacent records. All [ten incoming records](3-central-north-asia-adjacent.csv) match active participants in 4,98,79 with 80.508616 km² unfilled. Count these once.

The [baseline](pre-west-1000/3-west-asia.json) already includes the reviewed Thrace and Argos corrections. Its 18,237 exposed windows fall by 537. Run west-1000-replay.mjs on the archived coast-batch.ts --batch=3,4 observations and use west-1000-windows.mjs to regenerate the index. [Changes](west-1000-replay.json) cover 293 island and 322 mainland state-window pairs. Island 5865 has numerical drift below 1e-12 in 13 states. The replay checks every measurement, identical IDs and unchanged duplicate area there. No coordinate tolerance has changed. The 39 mainland participant list changes add only the selected owner. Retain the 1492–1501 mainland and 1497–1501 island transition checks for the next era.

The earlier contacts manifest pins the preview version of tests/west-1000-cuts.test.ts. Substituting markDisplayCuts(rows, year, true) for markDisplayCuts(rows, year) reproduces that exact hash. The B06 manifest pins the production test.
