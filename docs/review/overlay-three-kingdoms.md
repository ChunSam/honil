# Three Kingdoms review · 400 and 476

**Approved by the human reviewer on 2026-12-14 (`reviewed: true`).** Both snapshots replace the full mainland outline of the Gaya aggregate ("가야", Q28084). They show three margins per year, the eastern contact with Silla, the southern coast and the western inland limit. The unchanged base still puts "고령 대가야읍" inside Silla and leaves substantial gaps around the new outline. See the measurements below before approving either feature.

[우리역사넷, 철의 나라 가야][school] explains the shift in leadership from "김해 금관가야" to "고령 대가야". The base uses one outline from 347 through 533. These drafts retain a single identity because the evidence does not delimit the member states. The school text is an older public education source. I could not verify exact lines across the authorized 2022 editions.

I read the linked prose and tables. The places mark the outer localities of the documented groups at regional scale. No text locates a political boundary at a modern town center. Each linked Wikidata item has one Earth P625 claim in the build snapshot. Coordinates below are rounded longitude and latitude for identity checks only. Every inland join is an explicit gap. The assembler also counts connectors to Natural Earth as unsupported. Green in the SVG measures physical line coverage, with no implication of ancient survey precision.

## Inclusive slider intervals

- **400–449.** [금관가야][gold] dates the Goguryeo advance to Gimhae to 400. This starts a transition layer retaining the earlier distribution. [Late extent][late] places the eastern contraction across the late fourth and first half of the fifth centuries. [가야][aks] puts the emergence of the Goryeong-led federation in the mid-fifth century. We encode that approximate threshold as 450 and end the first interval one year earlier. Neither 449 nor 450 dates an observed border move. The early outline can overstate eastern reach toward the end.
- **450–512.** The same [mid-century regrouping][aks] starts the second interval. The late distribution may anticipate some western gains. The first dated challenge used here concerns an actual anchor, Hadong. [기전해][envoy] identifies Daesa with Hadong and describes the 513 dispute over Gimun and Daesa. [초촌리 고분군][transfer] reads the record as a transfer to Baekje. Stop before 513 without resolving the exact handover. The [532 fall of Gimhae][gold] comes later. From 513 the slider falls back to the base, whose outline has no endorsement here.
- IDs preserve representative years. The review generator compares the first active year, so the second SVG says 450. The decoded base Gaya and Silla geometries are identical across both spans. Checking 450 against 476 also gives the same four gaps despite the change in Baekje. The default lookup returns one draft in every year 400–512 and neither at 399 or 513. Production excludes both.

## [400 · gaya-400](overlay/gaya-400.svg)

[Recipe](../../data-src/overlay/gaya-400.json) · 400–449 · replaces `Q28084` · confidence **1** · **42.59% unsupported** · unreviewed when drafted.

This takes the early distribution at the transition. [금관가야][gold] dates the disruption around "김해" to 400. [가야][aks] describes the eastward reach and subsequent realignment over a wider period. The exact timing of the change at "밀양" and "부산" is a toggle candidate. [Early extent][early] does describe a possible third–fourth century river frontier. Its Hwangsanha runs from Wondong in Yangsan toward Eulsukdo, between Yangsan and Gimhae. That is downstream of the requested Goryeong–Miryang stretch. [가야][aks] allows early reach east of the river and describes a Nakdong frontier at the later peak. Keep gap 2. Neither account supports projecting the early join onto Natural Earth `Nakdong`.

| Order | Anchor                                                                     | Evidence and limits                                                                                                                                         |
| ----- | -------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1     | [고령 대가야읍](https://www.wikidata.org/wiki/Q16184071) 128.2500, 35.7333 | [가야][aks] includes "고령" in the early middle river group. The town marks its northern end in this sample.                                                |
| 2     | gap                                                                        | [Early extent][early] gives no continuous line to "밀양".                                                                                                   |
| 3     | [밀양](https://www.wikidata.org/wiki/Q42096) 128.7489, 35.4933             | [가야][aks] names this lower river locality among those shifting toward Silla in the early fifth century.                                                   |
| 4     | gap                                                                        | [Late extent][late] dates the eastern contraction only broadly.                                                                                             |
| 5     | [부산](https://www.wikidata.org/wiki/Q16520) 129.0750, 35.1800             | [가야][aks] includes "부산" in the early group. [Early extent][early] specifies "동래". The city point is a regional proxy.                                 |
| 6     | 남해안                                                                     | [가야][aks] identifies the southern coastal belt. Use the Natural Earth 10m mainland coast toward "사천만".                                                 |
| 7     | [사천읍](https://www.wikidata.org/wiki/Q12599887) 128.0904, 35.0828        | [사천시][bay] places the town on the "사물국" side of the bay. [예수리 고분군][tombs] attests early Gaya material nearby in the third and fourth centuries. |
| 8     | gap                                                                        | [사천시][bay] gives no dated inland line to "진주".                                                                                                         |
| 9     | [진주](https://www.wikidata.org/wiki/Q42144) 128.0847, 35.1928             | [가야][aks] includes this western locality on burial evidence.                                                                                              |
| 10    | gap                                                                        | [가야][aks] identifies the "남강" basin without a surveyed western limit.                                                                                   |
| 11    | [함양읍](https://www.wikidata.org/wiki/Q16173873) 127.7151, 35.5039        | [가야][aks] includes "함양" on the western margin. [Early extent][early] table 4 tentatively identifies the town.                                           |
| 12    | gap                                                                        | [Early extent][early] leaves the return to "고령" open.                                                                                                     |

## [476 · gaya-476](overlay/gaya-476.svg)

[Recipe](../../data-src/overlay/gaya-476.json) · 450–512 · replaces `Q28084` · confidence **1** · **26.74% unsupported** · unreviewed when drafted.

[가야][aks] describes a late fifth to early sixth century peak. [Late extent][late] distinguishes archaeological distributions from later written lists. The timing and extent of influence beyond "섬진강" versus control of the western uplands are toggle candidates. No maximum expansion or specific annexation is assigned to 476.

| Order | Anchor                                                                     | Evidence and limits                                                                                                                                                                                                |
| ----- | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1     | [고령 대가야읍](https://www.wikidata.org/wiki/Q16184071) 128.2500, 35.7333 | [Late extent][late] places the west bank group from "고령" southward.                                                                                                                                              |
| 2     | 낙동강                                                                     | [가야][aks] explicitly describes confrontation with Silla across the river. Use Natural Earth 10m `Nakdong` between the two nearest projections.                                                                   |
| 3     | [김해](https://www.wikidata.org/wiki/Q42082) 128.8811, 35.2342             | [Late extent][late] includes "김해" in the southern group at the lower river end.                                                                                                                                  |
| 4     | 남해안                                                                     | [가야][aks] describes the coastal belt. Follow the Natural Earth mainland toward "하동".                                                                                                                           |
| 5     | [하동읍](https://www.wikidata.org/wiki/Q12622418) 127.7369, 35.0826        | [Late extent][late] includes "하동" on the southwest. [고리리 유적][hadong] supports late fifth to early sixth century Gaya presence in the district. The county item Q26212 had two coordinates and was excluded. |
| 6     | gap                                                                        | [가야][aks] gives a peak reach across "섬진강" without a 476 line.                                                                                                                                                 |
| 7     | [함양읍](https://www.wikidata.org/wiki/Q16173873) 127.7151, 35.5039        | [Late extent][late] names this western upland district in the northern group.                                                                                                                                      |
| 8     | gap                                                                        | [가야][aks] describes westward movement through these districts without delimiting the intervening passes.                                                                                                         |
| 9     | [거창](https://www.wikidata.org/wiki/Q50206) 127.9103, 35.6861             | [Late extent][late] includes "거창" on the northern upland margin.                                                                                                                                                 |
| 10    | gap                                                                        | [Late extent][late] provides no continuous northern frontier back to "고령".                                                                                                                                       |

## Base fit and unresolved questions

I decoded the built epochs with `toPolities`, intersected each recipe with retained neighbors using polygon-clipping and measured spherical areas with D3. For gaps I subtracted the new footprint and retained neighbors from the old Gaya footprint and intersected the remainder with the app's coarse 110m land. These are approximate display discrepancies in km². Coast resolution differs from the 10m recipes. The review SVG compares only the replaced row.

| Year | Silla overlap near "고령" | Baekje overlap | Newly unassigned land | Largest gaps                                                                           |
| ---- | ------------------------: | -------------: | --------------------: | -------------------------------------------------------------------------------------- |
| 400  |                        12 |              0 |                 6,601 | West and northwest (~4,746), east toward "밀양" and "부산" (~1,283), coastal fragments |
| 476  |                        16 |              0 |                 5,987 | West and northwest (~3,188), east of the river toward the coast (~2,774)               |

### Where the blank areas fall

Each row below identifies one connected component per listed year. The locator is the spherical centroid in degrees east and north, which can fall in water. Place names describe nearby districts. Areas in km² show the display gap and, after the arrow, its intersection with [Natural Earth 10m land][fine] at the coastline revision. This second mask was used only for diagnosis. It cannot recover ancient shorelines. The finer intersections total about 5,241 and 4,628 km² respectively.

| Year | Locator         |      Display → land | Location and attribution                                                                                                                                                                                                                                                                                                                                                            |
| ---- | --------------- | ------------------: | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 400  | 127.810, 35.190 | 4,746.32 → 3,921.19 | From the Geochang uplands past Hamyang and west of Jinju to Hadong, Gwangyang Bay and the Namhae coast. [가야][aks] includes Geochang and Hadong by inference and explicitly notes missing direct evidence there. Gaya is plausible in parts. Control farther west and on the islands is unresolved.                                                                                |
| 400  | 128.882, 35.452 | 1,283.21 → 1,280.87 | Changnyeong and the Miryang fringe toward Yangsan and Busan. [가야][aks] allows changing affiliations at Changnyeong and Yangsan and records movement toward Silla at Changnyeong, Miryang and Busan. The dates and line within this strip are unknown.                                                                                                                             |
| 400  | 128.651, 35.054 |      525.12 → 33.23 | Jinhae Bay south of Changwon, including parts of Gadeokdo and northern Geoje. Mostly water. [Early extent][early] gives no island boundary here. The surviving land is unassigned.                                                                                                                                                                                                  |
| 400  | 129.001, 35.068 |            0.67 → 0 | Off Dadaepo, Busan. Water at 10m.                                                                                                                                                                                                                                                                                                                                                   |
| 400  | 129.060, 35.092 |        20.42 → 5.32 | Busan harbor and part of Yeongdo. The [Dongnae evidence][early] cannot settle control of the island.                                                                                                                                                                                                                                                                                |
| 476  | 127.773, 35.158 | 3,187.69 → 2,362.56 | Beyond Geochang and Hamyang toward eastern Namwon, down the Seomjin toward Gwangyang and Yeosu. [Late extent][late] includes eastern Namwon in the Gaya cultural area. [모루][moru] supports later Gaya connections on the lower river. [513 evidence][envoy] places Baekje in contention later. None fixes a 476 frontier or assigns the whole coast or islands.                   |
| 476  | 128.762, 35.357 | 2,774.00 → 2,265.18 | Changnyeong, Miryang, Yangsan and Busan through to Jinhae Bay. [Late extent][late] favors Silla at Changnyeong, Yangsan and Busan, while [가야][aks] supports a Silla alignment at Miryang. Gimhae and Changwon belong to the southern Gaya group. The connected bay portion includes water and islands of uncertain affiliation. A single Silla fill would cross this distinction. |
| Both | 128.236, 34.917 |           19.63 → 0 | Off southern Goseong near the Sacheon side. Water at 10m.                                                                                                                                                                                                                                                                                                                           |
| Both | 128.329, 34.930 |            5.93 → 0 | Farther east off Goseong toward Tongyeong. Water at 10m.                                                                                                                                                                                                                                                                                                                            |

The cited accounts do not establish a surviving Mahan jurisdiction for any component. A blank can reflect missing neighboring geometry even where cultural affiliation is well supported. It does not imply empty land.

The two outlines have different evidence coverage. Their areas cannot measure territorial growth. A coordinated neighboring reconstruction needs independent evidence. Silla Q28456 and Baekje Q28428 remain intact. The validator checks only overlay pairs. Each snapshot has one overlay.

I also tested the base at "풍납토성" (Q11282530) and "몽촌토성" (Q6899474). Both fall in Baekje in 400 and Goguryeo Q28370 in 476. "공산성" (Q12584692) stays in Baekje. This captures the broad [475 transition](https://encykorea.aks.ac.kr/Article/E0071958). [광개토왕](https://encykorea.aks.ac.kr/Article/E0005057) distinguishes the 396 campaign from the reign's reach toward "임진강". Neither source supplies a chain of dated frontier sites for both complete polities. Keep the pre-475 river frontier and the post-475 southern limit as separate toggle candidates. No northern replacement or conjectural river was drawn.

The pinned Korean river lines include `Han`, `Namhan`, `Nakdong`, `Tumen` and two `Yalu` entries. "대동강", "청천강", "임진강" and "금강" are absent. The recipes use only the pinned physical layers. Regenerate with `npm run build:data` then `npm run review:overlay`. Both SVGs carry the [base data credits and change notice](../licenses.md).

[school]: https://contents.history.go.kr/mobile/ta/view.do?levelId=ta_m71_0030_0010_0040_0010
[early]: https://contents.history.go.kr/mobile/nh/view.do?levelId=nh_007_0070_0040_0020
[late]: https://contents.history.go.kr/mobile/nh/view.do?levelId=nh_007_0080_0010_0030
[aks]: https://encykorea.aks.ac.kr/Article/E0000257
[gold]: https://encykorea.aks.ac.kr/Article/E0007597
[bay]: https://encykorea.aks.ac.kr/Article/E0026017
[tombs]: https://encykorea.aks.ac.kr/Article/E0026022
[hadong]: https://encykorea.aks.ac.kr/Article/E0060569
[envoy]: https://encykorea.aks.ac.kr/Article/E0008424
[transfer]: https://encykorea.aks.ac.kr/Article/E0057069
[moru]: https://encykorea.aks.ac.kr/Article/E0018486
[fine]: https://raw.githubusercontent.com/nvkelso/natural-earth-vector/ca96624a56bd078437bca8184e78163e5039ad19/geojson/ne_10m_land.geojson
