# Korea, 1455–2024 · student reading audit

The production data give **일제 강점기의 한국** at Seoul and Pyongyang in 1920, **미군정 / 소련군정** in 1946 and **대한민국 / 북한** in 1960. The main remaining risk is reading the fill at a frontier or in a war epoch as a precise statement of sovereignty.

## Reproduce

Run `npm run build:data` and `node scripts/survey-korea.ts`. The script decodes all 184 overlapping base epochs (the first starts in 1453), reports each probe as ID.component index and repeats the 29 affected epochs after production filtering and `mergeYear`. Each relevant overlay covers entire epochs within the survey. The legend uses the same Korean name lookup and relabel exception as the globe. All regional IDs have Korean displays.

The regional list includes every row intersecting 123–132.5° E, 32–43.5° N. Checking every pair in this window also catches nearby coasts and borders separated by simplification gaps. Distinct IDs now have distinct default fills in each snapshot. This checks equality, not perceived contrast. D3 point containment samples the decoded geometry. A gap means no hit at that coordinate. Points are diagnostic locations, not claims about historical settlements or proof of continuous coverage.

## Epochs and components

Consecutive epochs with identical results are grouped. N counts epochs. Numbers omit the Q prefix in the legend below. A dash means no row. The columns show production assignments before approval of the [war-year corrections](overlay-war-years.md). In the review build, S in 1595–99 and S, K and U in 1636–39 become Q28179. P covers Pyongyang, Hamhung and Hoeryong, which always share a component. S is Seoul, K Kaesong, J Jeju, U Sinuiju (124.4, 40.1), Y Yanji, M Shenyang, V Vladivostok and Japan is the Kyushu probe. Other lists remaining regional IDs. The script retains multiple hits, including the two Q159 hits at V from 1992.

| Years     | N   | S       | P        | K       | J      | U        | Y        | M        | V       | Japan   | Other        |
| --------- | --- | ------- | -------- | ------- | ------ | -------- | -------- | -------- | ------- | ------- | ------------ |
| 1455–1467 | 3   | 28179   | 28179    | 28179   | 28179  | 9903     | 9903     | 9903     | -       | 1154406 | -            |
| 1468–1515 | 9   | 28179   | 28179    | 28179   | 28179  | 9903     | 9903     | 9903     | -       | 204023  | -            |
| 1516–1571 | 11  | 28179   | 28179    | 28179   | 28179  | 9903     | -        | 9903     | -       | 204023  | 8959         |
| 1572–1594 | 4   | 28179   | 28179    | 28179   | 28179  | 9903     | -        | 9903     | -       | 319531  | 8959         |
| 1595–1599 | 1   | 319531  | 28179    | 28179   | 28179  | 9903     | -        | 9903     | -       | 319531  | 8959         |
| 1600–1601 | 1   | 28179   | 28179    | 28179   | 28179  | 9903     | -        | 9903     | -       | 205662  | 319531 8959  |
| 1602–1618 | 3   | 28179   | 28179    | 28179   | 28179  | 9903     | -        | 9903     | -       | 205662  | 8959         |
| 1619–1621 | 1   | 28179   | 28179    | 28179   | 28179  | 9903     | -        | 9903     | -       | 205662  | 1062546 8959 |
| 1622–1625 | 1   | 28179   | 28179    | 28179   | 28179  | 1062546  | 1062546  | 9903     | -       | 205662  | 8959         |
| 1626–1635 | 3   | 28179   | 28179    | 28179   | 28179  | 1062546  | 1062546  | 1062546  | -       | 205662  | 8959         |
| 1636–1639 | 1   | 1062546 | 28179    | 1062546 | 28179  | 1062546  | 1062546  | 1062546  | -       | 205662  | -            |
| 1640–1644 | 2   | 28179   | 28179    | 28179   | 28179  | 1062546  | 1062546  | 1062546  | 1062546 | 205662  | -            |
| 1645–1859 | 71  | 28179   | 28179    | 28179   | 28179  | 8733     | 8733     | 8733     | 8733    | 205662  | -            |
| 1860–1867 | 7   | 28179   | 28179    | 28179   | 28179  | 8733     | 8733     | 8733     | 34266   | 205662  | -            |
| 1868–1869 | 1   | 28179   | 28179    | 28179   | 28179  | 8733     | 8733     | 8733     | 34266   | 205662  | 188712       |
| 1870–1897 | 8   | 28179   | 28179    | 28179   | 28179  | 8733     | 8733     | 8733     | 34266   | 188712  | -            |
| 1898–1899 | 1   | 28233   | 28233    | 28233   | 28233  | 8733     | 8733     | 8733     | 34266   | 188712  | -            |
| 1900–1904 | 1   | 28233   | 28233    | 28233   | 28233  | 34266    | 34266    | 34266    | 34266   | 188712  | 8733         |
| 1905–1910 | 2   | 28233   | 28233    | 28233   | 28233  | 8733     | 8733     | 8733     | 34266   | 188712  | -            |
| 1911      | 1   | 503585  | 503585   | 503585  | 503585 | 8733     | 8733     | 8733     | 34266   | 188712  | -            |
| 1912–1915 | 4   | 503585  | 503585   | 503585  | 503585 | 13426199 | 13426199 | 13426199 | 34266   | 188712  | -            |
| 1916      | 1   | 503585  | 503585   | 503585  | 503585 | 175379   | 175379   | 175379   | 34266   | 188712  | -            |
| 1917      | 1   | 503585  | 503585   | 503585  | 503585 | -        | -        | -        | 139319  | 188712  | 31113        |
| 1918–1919 | 2   | 503585  | 503585   | 503585  | 503585 | -        | -        | -        | 4398229 | 188712  | 31113        |
| 1920–1921 | 1   | 503585  | 503585   | 503585  | 503585 | -        | -        | -        | 236036  | 188712  | -            |
| 1922–1923 | 1   | 503585  | 503585   | 503585  | 503585 | -        | -        | -        | 1381504 | 188712  | 31113        |
| 1924–1927 | 3   | 503585  | 503585   | 503585  | 503585 | -        | -        | -        | 15180   | 188712  | -            |
| 1928      | 1   | 503585  | 503585   | 503585  | 503585 | -        | -        | -        | 15180   | 188712  | 31113        |
| 1929      | 1   | 503585  | 503585   | 503585  | 503585 | 31113    | 31113    | 31113    | 15180   | 188712  | -            |
| 1930–1931 | 1   | 503585  | 503585   | 503585  | 503585 | 13426199 | 13426199 | 13426199 | 15180   | 188712  | -            |
| 1932–1945 | 10  | 503585  | 503585   | 503585  | 503585 | 503585   | 188712   | 188712   | 15180   | 188712  | -            |
| 1946–1947 | 2   | 484104  | 15242873 | 484104  | 484104 | 15242873 | 15180    | 15180    | 15180   | 30      | 13426199     |
| 1948      | 1   | 884     | 423      | 884     | 884    | 17427    | 17427    | 17427    | 15180   | 30      | 13426199     |
| 1949      | 1   | 884     | 423      | 884     | 884    | 17427    | 17427    | 17427    | 15180   | 30      | -            |
| 1950–1952 | 1   | 884     | 423      | 884     | 884    | 148      | 148      | 148      | 15180   | 30      | -            |
| 1953–1991 | 15  | 884     | 423      | 423     | 884    | 148      | 148      | 148      | 15180   | 17      | -            |
| 1992–2024 | 6   | 884     | 423      | 423     | 884    | 148      | 148      | 148      | 159     | 17      | -            |

- **1455–1910.** In the base, a separate mainland component covers S, P and K except in two epochs. The 1588–94 epoch still shows Joseon at all three. In 1595–99 Seoul and Busan share a Japanese component separate from Kyushu, splitting the Joseon mainland. In 1636–39 Seoul and Kaesong join the Later Jin mainland while Busan remains with Pyongyang. The southeast Sinuiju check (124.45, 40.05) follows P throughout the survey except in 1636–39, when it follows S.
- **1911–45.** Replace Q503585 with Q188712 to read the base mainland and Jeju. Korea is a separate component through 1931 and joined to Manchuria from 1932. The [existing relabel](overlay-japanese-rule.md) separates it in both cases and adds Ulleungdo.
- **1946–47.** In the base, Q484104 is part of Q30, separate from Kyushu. Q15242873 is joined to Manchuria in Q15180. The [existing relabels](overlay-1946.md) isolate both administrations.
- **1948–2024.** Separate northern and southern rows. Kaesong switches in 1953. The 1950–52 epoch retains the same point assignments within Korea as 1948–49. It cannot illustrate changing fronts.
- **Islands.** Jeju always has a separate component. Ulleungdo has no base hit anywhere and only appears in the 1911–45 overlay. Tsushima and Dokdo have no polygon hits throughout. The fixed [독도 · 대한민국 label](../../data-src/places-ko.json) is independent of polygons and unchanged.

## Changes

- The 16-color FNV-1a lookup gave Q423, Q17427 and Q30 the same purple in 1948–49, with Q30 still matching Q423 through 1952. Q31113 matched Q188712 in 1917–19, 1922–23 and 1928–29. Q503585 matched Q139319 in 1917 and Q1381504 in 1922–23. Four stable palette exceptions cover these groups without changing the US, Japan or any other IDs. No Joseon–Qing or north–south collision appeared.
- [북한](https://encykorea.aks.ac.kr/Article/E0024785) is the reserved short name for Q423. The previous full name was accurate. The shorter form fits the student map. [우리역사넷 on the Chinese Civil War](https://contents.history.go.kr/mobile/kc/view.do?levelId=kc_i501650) describes territorial control by the two parties. Adding 지배 지역 to 중국공산당 and 중국국민당 distinguishes mapped control from country names. These ID-wide labels do not verify the extent of any polygon. 조선, 대한제국 and 대한민국 already resolve consistently.
- Two [war-year relabels](overlay-war-years.md) restore 조선 at the affected peninsula sites in the review build. Both pieces use Q28179 and share a fill. Their common edges are hidden. The corrected pieces carry the evidence in their panels. Both recipes await human review, so the production assignments above still apply.

## Deferred

- **Wartime detail.** The map does not locate individual coastal forts or reconstruct changing fronts. The 1636 river cut leaves small fragments for review. [우리역사넷](https://contents.history.go.kr/mobile/kc/view.do?code=kc_age_30&levelId=kc_n304800) dates the change from Later Jin to Qing to 1636. The base Q1062546 spans both names and retains 후금 outside the mask through 1644. A global rename would affect earlier years.

- **Frontier and Gando.** U often follows the neighboring row even when the southeast check is inside Korea. U, Yanji and Shenyang all lack hits in 1917–28. Yanji also lacks a hit in 1516–1621. Do not infer sovereignty from a blank or move a river to fit one point. Resolving these gaps, the Yalu–Tumen discrepancies documented in the earlier reviews and missing island geometry requires separate evidence and border review.
- **Epoch boundaries.** The base switches to 대한제국 in 1898 and keeps it through the 1908–10 epoch. [일제강점기](https://encykorea.aks.ac.kr/Article/E0047318) starts in 1910. The 1945 view still shows pre-liberation Korea, as explained in the existing panel. A whole-epoch name change would affect other dates.
- **Outside Korea.** Manchuria remains Q188712 in 1932–45 and Q15180 in 1946–47. [우리역사넷](https://contents.history.go.kr/mobile/kc/view.do?levelId=kc_i501650) describes Soviet withdrawal in 1946 and competing forces in the region. Kyushu remains Q30 through 1952. Correcting the geographically mixed rows would require separate regional work.

## Regional legend

| ID        | English                                         | Korean display            | Fill    |
| --------- | ----------------------------------------------- | ------------------------- | ------- |
| Q1062546  | Later Jin Dynasty                               | 후금                      | #c4a374 |
| Q1154406  | Ashikaga Shogunate                              | 무로마치 막부             | #78badb |
| Q13426199 | Republic of China                               | 중화민국 대륙 시기        | #99c680 |
| Q1381504  | Provisional Priamurye Government                | 프리아무리예 임시 정부    | #c890d9 |
| Q139319   | Russian Republic                                | 러시아 공화국             | #c890d9 |
| Q148      | People's Republic of China                      | 중화인민공화국            | #e6bc68 |
| Q15180    | Union of Soviet Socialist Republics             | 소련                      | #dc7892 |
| Q15242873 | Soviet Civil Administration                     | 소련군정                  | #76a7dc |
| Q159      | (Russian Federation)                            | 러시아                    | #99c680 |
| Q159      | Russian Federation                              | 러시아                    | #99c680 |
| Q17       | Japan                                           | 일본                      | #ed936e |
| Q17427    | Communist Party of China                        | 중국공산당 지배 지역      | #e7a252 |
| Q175379   | Empire of China                                 | 중화제국                  | #ed936e |
| Q188712   | Empire of Japan                                 | 일본 제국                 | #78badb |
| Q204023   | Warring States Japan                            | 일본(센고쿠 시대)         | #81c9a5 |
| Q205662   | Tokugawa Shogunate                              | 에도 막부                 | #81c9a5 |
| Q236036   | Republics of the Soviet Union                   | 소비에트 연방의 공화국    | #e7a252 |
| Q28179    | Joseon                                          | 조선                      | #99c680 |
| Q28233    | Korean Empire                                   | 대한제국                  | #c4a374 |
| Q30       | United States of America                        | 미국                      | #9c91df |
| Q31113    | Kuomintang                                      | 중국국민당 지배 지역      | #e795b6 |
| Q319531   | Warring States Japan                            | 일본(아즈치모모야마 시대) | #c4a374 |
| Q34266    | Russian Empire                                  | 러시아 제국               | #e6bc68 |
| Q423      | Democratic People's Republic of Korea           | 북한                      | #d38673 |
| Q4398229  | Russian State                                   | 러시아국                  | #b4a0ce |
| Q484104   | United States Army Military Government in Korea | 미군정                    | #e6bc68 |
| Q503585   | Korea under Japanese rule                       | 일제 강점기의 한국        | #53c1c4 |
| Q8733     | Qing Dynasty                                    | 청나라                    | #b4a0ce |
| Q884      | Republic of Korea                               | 대한민국                  | #53c1c4 |
| Q8959     | Northern Yuan                                   | 북원                      | #dc7892 |
| Q9903     | Ming Dynasty                                    | 명나라                    | #b4a0ce |

Derived from simplified Cliopatria epochs with Honil labels, point sampling and the existing overlays. [Attribution, CC BY 4.0 and change notice](../licenses.md).
