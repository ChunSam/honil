# B05 pilot after user approval

The pilot does not count toward B06–B09 coverage. No country or era has a final precision verdict. The user approved the six island recipes after preview. All six are now included in production. The experimental coastal sweep remains opt-in pending worldwide adjudication.

## Reproduction

Use Node 26 and run `npm run build:data`. Run `node scripts/boundaries/pilot.ts` to compare the current production data with a reconstruction excluding the six supplements, then `npm test -- tests/boundary-pilot.test.ts tests/dalmatia.test.ts tests/overlay.test.ts tests/shore-fit.test.ts`. For the production pilot use `VITE_BOUNDARY_PILOT=1 BASE_PATH=/honil/ npm run build` and `BASE_PATH=/honil/ npm run preview`. The archived B02 preview is under `coverage/boundaries/b02/dist`. Use the [plan's cameras](../boundary-rebuild.md), dismiss the usage banner and keep the sidebar open at 1138×955. The map crop starts at (0,70) and measures 736×810 CSS pixels. No network-level tile completion or cache temperature was recorded.

The detailed coast mask is the physical reference. The pilot sweeps sampled segments toward nearby water using the common overview and lets the detailed ocean mesh occlude them. It does not provide dated evidence of which dry edges are coastal. It is unsuitable for general release without the later source review. Repeated sharp turns, positions beyond ±180°, inward folds, nearby borders and unstable winding can cause a fallback. The former 538 India clearance defect and a Canadian ring inversion affecting northeast Asia in 2024 have regression tests. The latter produced an artifact far from the modified coast. The corrected northeast crop matches B02 byte for byte.

## Comparisons

Counts are B02 scan crossings. They are not island or error counts. The 50-crossing diagnostic applies to the two Mediterranean reports. A passing count does not certify every visible segment. The pictures below are development and archived captures, including intermediate pilot revisions. Repeat on the accepted production version before approval.

| Camera                               |                           B02 | Pilot without new island assignments |                     Draft |
| ------------------------------------ | ----------------------------: | -----------------------------------: | ------------------------: |
| France                               |      [459](france-before.jpg) |               [30](france-pilot.jpg) |                           |
| Italy                                |       [779](italy-before.jpg) |                [77](italy-pilot.jpg) |     [45](italy-draft.jpg) |
| Dalmatia 1818, 43.21, 16.63, 0.08    |    [731](dalmatia-before.jpg) |                                      | [181](dalmatia-draft.jpg) |
| Brazil 1818, −12.97, −38.5, 0.169872 |      [121](brazil-before.jpg) |                [3](brazil-pilot.jpg) |                           |
| Seto 1818                            |        [102](seto-before.jpg) |                 [85](seto-pilot.jpg) |                           |
| Seto 2024                            | [103](seto-modern-before.jpg) |           [4](seto-modern-pilot.jpg) |                           |
| Korea 538                            |       [264](korea-before.jpg) |               [206](korea-pilot.jpg) |                           |
| Central Europe 1815                  |        [0](europe-before.jpg) |                [0](europe-pilot.jpg) |                           |
| Northeast Asia 2024                  |     [0](northeast-before.jpg) |             [0](northeast-pilot.jpg) |                           |

The French former gap at (223,421) selected the Bourbon restoration. (391,303) and (462,302) selected France and Piedmont-Sardinia respectively. (365,441) deselected. Sicily at (315,631) and (331,610) and Calabria at (351,609) selected the Two Sicilies. The strait at (340,610) deselected. Those country panels linked to Cliopatria. Wheel [zoom](italy-zoom.jpg) reached 0.080062. The longitude changed from 15.923781 to [17.771942](italy-left.jpg) and [14.766317](italy-right.jpg) at latitude 39.703073. The recorded picks are manual evidence, not a live browser test.

Brazil (446,376) selected Portugal, (366,488) sea. Korea (312,479), (397,478), (362,531) selected Baekje, Silla and Gaya. Seto (275,408) and (417,559) selected the Edo shogunate in 1818 and Japan in 2024. Central Europe (327,413), (371,411), (399,411) returned Berg, Saxe-Weimar-Eisenach and the German Confederation. These record the current data and do not validate the historical claims. Northeast Asia (277,338) and (471,531) selected China and Russia. The stepped frontier is unresolved.

## Six approved recipes

The trial interval is the existing 1815–1819 frame of Q131964. It does not assert a change in 1820. Each recipe in `data-src/overlay/austria-1815-*.json` specifies a closed [Natural Earth contour](https://github.com/nvkelso/natural-earth-vector/blob/ca96624a56bd078437bca8184e78163e5039ad19/geojson/ne_10m_coastline.geojson) by index and SHA-256, confidence 2 and approved status. Modern geometry is illustrative. Political evidence comes from the following separate entries. All six clicks returned no selection on B02 and the Austrian Empire with the matching article in the draft. Water at (430,501) remained unselected.

| Suffix and reference                                        | Contour | Click   |
| ----------------------------------------------------------- | ------: | ------- |
| [solta](https://www.enciklopedija.hr/clanak/solta)          |    1216 | 323,443 |
| [brac](https://www.enciklopedija.hr/clanak/brac-otok)       |    1215 | 371,454 |
| [hvar](https://www.enciklopedija.hr/clanak/hvar-otok)       |    1214 | 370,486 |
| [vis](https://www.enciklopedija.hr/clanak/vis-otok)         |    1213 | 299,505 |
| [korcula](https://www.enciklopedija.hr/clanak/korcula-otok) |    1210 | 390,530 |
| [lastovo](https://www.enciklopedija.hr/clanak/lastovo-otok) |    1207 | 405,562 |

The pilot comparison found no pair with more than one square metre of newly overlapping area in the four tested years, including separate production and draft merges for 1815 and 1818. The final measurement subtracts the old intersection from the new intersection geometrically to detect equal-area shifts. The detailed mask also verifies an unassigned island at (374,499) where the browser returned no selection. It does not resolve the 145 baseline flags, the six previously documented evidence warnings, smaller islands, unverified historical coastlines or unreviewed assignments. Full camera sweeps remain for B09. Earlier stages were re-approved after promotion.

## Production pilot after promotion

[Recorded selections](approved-picks.json) contain 42 UI observations. The first 30 cover all nine cameras. Another 12 check Brač and Lastovo in 1814, 1815, 1816, 1817, 1819 and 1820. All five years of the 1815–1819 interval displayed the correct sources. Both points were unassigned outside that frame. This is a coverage gap for later review, not a claim of historical transition.

[France](france-approved.jpg) measured 30 crossings, [Italy](italy-approved.jpg) 44, [Dalmatia](dalmatia-approved.jpg) 187 and [Brazil](brazil-approved.jpg) 3. The [zoomed](italy-zoom-approved.jpg), [left](italy-left-approved.jpg) and [right](italy-right-approved.jpg) views followed the same camera path as above. [Korea](korea-approved.jpg) measured 206, [Seto](seto-approved.jpg) 85, [modern Seto](seto-modern-approved.jpg) 95, [central Europe](europe-approved.jpg) and [northeast Asia](northeast-approved.jpg) zero. The earlier modern Seto count of four did not reproduce. Use 95 for this revision. A fixed draft swatch for Lastovo differed by 20 red levels under JPEG compression. The production test uses an independent Austrian mainland swatch at crop (275,250) and the original tolerance of 18 for both the reference and island comparisons.
