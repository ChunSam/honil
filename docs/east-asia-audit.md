# East Asia audit

The clearest problems are a surviving Gojoseon in 100 BCE, missing Buyeo in 400 and Balhae in 700, and a stationary Goryeo frontier across the 993 settlement. **Balhae is visible in 740** in this build.

## Method and evidence

Run against the built data and a running Honil dev or preview server. Substitute its base URL, including any path prefix.

```sh
node scripts/audit-region.ts -100 400 700 1000 1400
npm run screenshot -- http://127.0.0.1:5173/ 40,125,0.39 -100 400 700 1000 1400
```

The first command selects the inclusive epoch, decodes its TopoJSON and tests each Polygon or MultiPolygon against the closed study window (33–48°N, 115–135°E). Edge contact counts. The camera covers a different area. Tables use the app's display lookup, original row bounds and whole polity spans. Negative years are BCE, with no year zero in the UI. The second command uses system Chrome on macOS and overwrites the named PNGs. Camera order is latitude, longitude, altitude in globe radii above the surface.

Follow Ministry curriculum and writing guidelines first, then material common to authorized 2022 revised high school 한국사 textbooks. The linked 한국민족문화대백과사전 articles document the historical comparisons below. They do not establish agreement across every textbook edition. Keep disputed boundaries open for a theory toggle or confidence 1. Campaigns, diplomatic recognition and occupation have different geographic implications.

The following credit applies to all tables and accompanying screenshots. Honil filtered the epoch data, added Korean labels and rendered the views.

> 세계 역사 경계 자료는 Ed Chalstrey와 James Bennett의 [Cliopatria v0.2.2][commit]([Seshat Global History Databank][readme], [CC BY 4.0][by])를 사용했습니다. 혼일은 경계선을 단순화하고 시기별로 나누어 TopoJSON으로 변환했습니다. [자료 인용 정보][release] · [연구 논문][paper]
>
> 자연 지형은 [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/)(퍼블릭 도메인), 한국어 명칭과 장소 좌표는 [Wikidata](https://www.wikidata.org/wiki/Wikidata:Licensing)(CC0)를 사용했습니다.

[commit]: https://github.com/Seshat-Global-History-Databank/cliopatria/commit/04b4e06bb4cce4f4834a057efbd23d4453619256
[readme]: https://raw.githubusercontent.com/Seshat-Global-History-Databank/cliopatria/04b4e06bb4cce4f4834a057efbd23d4453619256/README.md
[release]: https://zenodo.org/records/24518977
[paper]: https://doi.org/10.1038/s41597-025-04516-9
[by]: https://creativecommons.org/licenses/by/4.0/

## Regional inventory

### [-100](east-asia-audit/-100.png)

| Display | Cliopatria  | Wikidata | Row       | Polity    |
| ------- | ----------- | -------- | --------- | --------- |
| 진국    | Korean Jin  | Q1155101 | -197..-92 | -197..-92 |
| 한나라  | Han Dynasty | Q7209    | -110..-92 | -206..237 |
| 고조선  | Gojoseon    | Q28405   | -110..-92 | -197..-92 |

### [400](east-asia-audit/400.png)

| Display   | Cliopatria       | Wikidata | Row      | Polity    |
| --------- | ---------------- | -------- | -------- | --------- |
| 탐라      | Tamna            | Q28057   | 263..681 | 263..1278 |
| 가야      | Kaya confederacy | Q28084   | 347..533 | 43..566   |
| 신라      | Silla            | Q28456   | 378..533 | 378..681  |
| 서진·동진 | Western Jin      | Q7352    | 394..401 | 265..425  |
| 고구려    | Goguryeo         | Q28370   | 395..401 | -36..681  |
| 백제      | Baekje           | Q28428   | 395..475 | 347..660  |
| 후연      | Later Yan        | Q1534482 | 395..401 | 387..409  |
| 북위      | Northern Wei     | Q875305  | 397..401 | 387..533  |

### [700](east-asia-audit/700.png)

| Display           | Cliopatria    | Wikidata | Row      | Polity   |
| ----------------- | ------------- | -------- | -------- | -------- |
| 일본(아스카 시대) | Asuka Japan   | Q210688  | 540..709 | 540..709 |
| 통일신라          | Unified Silla | Q715257  | 682..891 | 682..935 |
| 돌기시            | Türgesh       | Q1277895 | 692..704 | 692..749 |
| 당나라            | Tang Dynasty  | Q9683    | 692..704 | 623..910 |

### [1000](east-asia-audit/1000.png)

| Display           | Cliopatria    | Wikidata | Row       | Polity    |
| ----------------- | ------------- | -------- | --------- | --------- |
| 일본(헤이안 시대) | Heian Japan   | Q193292  | 814..1093 | 793..1187 |
| 탐라              | Tamna         | Q28057   | 936..1278 | 263..1278 |
| 고려              | Goryeo        | Q28208   | 936..1215 | 922..1394 |
| 요나라            | Liao Dynasty  | Q4958    | 990..1039 | 911..1125 |
| 송나라            | Northern Song | Q7462    | 990..1039 | 961..1278 |

### [1400](east-asia-audit/1400.png)

| Display       | Cliopatria         | Wikidata | Row        | Polity     |
| ------------- | ------------------ | -------- | ---------- | ---------- |
| 무로마치 막부 | Ashikaga Shogunate | Q1154406 | 1344..1458 | 1344..1571 |
| 북원          | Northern Yuan      | Q8959    | 1375..1401 | 1375..1635 |
| 명나라        | Ming Dynasty       | Q9903    | 1385..1401 | 1375..1644 |
| 조선          | Joseon             | Q28179   | 1395..1414 | 1395..1897 |

## Issue list

High means a missing or surviving state or a major frontier change. Medium indicates misleading chronology or a boundary needing review. Low indicates a simplification with broadly plausible placement. Additional years below use the same query with different year arguments.

### 100 BCE

- **High · Gojoseon and Han administration.** Gojoseon still occupies the northwest through 92 BCE. Han stops on the mainland side and no commanderies are distinguished. [한사군](https://encykorea.aks.ac.kr/Article/E0061664) places the fall of Wiman Joseon in 108 BCE and describes Lelang, Xuantu, Lintun and Zhenfan before the consolidation of 82 BCE. Han administration should be apparent by this snapshot.
- **Medium · Lelang location.** The undivided Gojoseon area leaves no way to distinguish the peninsula and Liaodong interpretations discussed in [낙랑군](https://encykorea.aks.ac.kr/Article/E0011576). Record both for Phase 4. This audit selects neither site.

### 400

- **High · Buyeo.** No Buyeo intersects the window. Much of the interior north of Goguryeo is unassigned. [부여](https://encykorea.aks.ac.kr/Article/E0024368) describes a weakened polity in northern Manchuria surviving until 494. Its late center and extent need separate evidence.
- **Medium · Goguryeo and Baekje.** Goguryeo extends from southern Manchuria to the Han River vicinity and farther south on the east coast. Baekje holds the west and southwest up to the Hanseong area. The shared edge stays fixed on Baekje's side through 475. [광개토왕](https://encykorea.aks.ac.kr/Article/E0005057) records an advance across the Han in 396 and intervention in Silla in 400. [웅진천도](https://encykorea.aks.ac.kr/Article/E0071958) dates Baekje's loss of Hanseong to 475. Check the capital's side of the boundary at the transition. Neither campaign alone establishes permanent annexation.
- **Low · Silla and Gaya.** Silla occupies the southeast around Gyeongju. A single Gaya block spans the south coast west of Silla into the lower Nakdong region. [신라](https://encykorea.aks.ac.kr/Article/E0032800) and [가야](https://encykorea.aks.ac.kr/Article/E0000257) support those broad centers. The single block obscures the separate Gaya polities and the weakening of Gimhae's Geumgwan Gaya after the fighting in 400.
- **High · Goguryeo span.** `Q28370` runs from 36 BCE through 681 and still appears in 676. The conventional range is 37 BCE through 668 ([동명성왕](https://encykorea.aks.ac.kr/Article/E0016431), [고구려](https://encykorea.aks.ac.kr/Article/E0003323)). Preserve the source years in the inventory. A global one-year shift cannot fix both ends.
- **Medium · Other founding and end dates.** Baekje starts in 347 and Silla in 378. The traditional foundations are [18 BCE for Baekje](https://encykorea.aks.ac.kr/Article/E0022355) and [57 BCE for Silla](https://encykorea.aks.ac.kr/Article/E0032800). The Gaya aggregate lasts to 566, beyond the falls of [Geumgwan Gaya in 532](https://encykorea.aks.ac.kr/Article/E0007597) and [Daegaya in 562](https://encykorea.aks.ac.kr/Article/E0013970). The first mapped row is a poor proxy for a foundation date.

### 700 and the 740 check

- **Medium · Unified Silla.** The 700 view correctly shows Unified Silla. The switch from Silla to Unified Silla occurs in 682, after the [676 conclusion of the war with Tang](https://encykorea.aks.ac.kr/Article/E0026483). One row through 891 already reaches the Daedong area in the west and farther north inland. [패강진](https://encykorea.aks.ac.kr/Article/E0059791) distinguishes earlier occupation, Tang recognition in 735 and subsequent development. Review the fixed northern edge without treating recognition as the first occupation.
- **High · Balhae.** In 700 Tang fills the belt north of Silla and the interior beyond is largely blank. [발해](https://encykorea.aks.ac.kr/Article/E0021626) dates the state to 698–926, founded around Dongmosan. Cliopatria gives `Q28322` only 705–925. **The reported absence in 740 was not reproduced.** The inclusive 705–740 row intersects the window and renders as a lavender band above Silla in Chrome. It uses one footprint throughout King Mu's expansion. Check its limited reach into Manchuria separately from the missing years. Influence toward the Amur does not establish a border there.

### 1000

- **High · Gangdong Six Prefectures.** Goryeo's northwest stops south of the lower Yalu. Liao extends down to meet it. The same Goryeo row covers 992 and 1000. [강동육주](https://encykorea.aks.ac.kr/Article/E0001049) describes Seo Hui's 993 negotiation and progressive fortification from 994 toward the Yalu's eastern bank. Show the northwest advance by 1000 without extending the whole northern frontier to the river.

### 1400

- **Medium · Early Joseon frontier.** A continuous diagonal edge runs from the lower Yalu side toward the northeastern coast, short of the full Tumen bend. This broadly fits an earlier stage but smooths over the gaps between outposts. [사군](https://encykorea.aks.ac.kr/Article/E0025393) places the four counties on the upper Yalu under Sejong. [육진](https://encykorea.aks.ac.kr/Article/E0042168) distinguishes early northeastern footholds from completion of the six garrisons in 1449. Check the upper Yalu and Tumen separately. Do not project the completed frontier back to 1400.
- **Medium · Dynastic transition.** Goryeo spans 922–1394 and Joseon starts in 1395. [고려](https://encykorea.aks.ac.kr/Article/E0003424) dates Goryeo to 918–1392 and [육진](https://encykorea.aks.ac.kr/Article/E0042168) lists Joseon's founding king from 1392. The display delays the handover.

## Overlay plan

Candidate snapshots for evidence review. Each list gives local `replaces` IDs. An empty list means a missing polity. Preserve adjacent empires outside any proven overlap. Do not hide a whole empire to correct one frontier.

| Period                 | Years and replacement candidates                                                                                                                                                        |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Three Kingdoms         | 400 and 476 (before and after Hanseong) — Goguryeo `Q28370`, Baekje `Q28428`, Silla `Q28456`, Gaya `Q28084`. Buyeo `[]` where supported.                                                |
| Balhae / Unified Silla | 676 — Silla `Q28456` and surviving Goguryeo row `Q28370`. 700 — Unified Silla `Q715257`, Balhae `[]`, check local Tang `Q9683` overlap. 740 — Unified Silla `Q715257`, Balhae `Q28322`. |
| Goryeo                 | 992 and 1000 — Goryeo `Q28208`. Check Liao `Q4958` locally in the northwest after the settlement.                                                                                       |
| Early Joseon           | 1400 and 1449 — Joseon `Q28179`, checking the upper Yalu and Tumen advances independently.                                                                                              |
