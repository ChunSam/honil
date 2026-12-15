**Approved by the human reviewer on 2026-12-15 (`reviewed: true`) for `japanese-rule-1910`.**

## Korea under Japanese rule · 1911–1945

[1911 SVG](overlay/japanese-rule-1910.svg) · [1932 SVG](overlay/japanese-rule-1910-1932.svg) · [recipe](../../data-src/overlay/japanese-rule-1910.json) · [Q503585](https://www.wikidata.org/wiki/Q503585). Confidence **2**, no theory switch, excluded from production until it was approved.

**일제 강점기의 한국** identifies the place and the period of colonial rule. [일제강점기](https://encykorea.aks.ac.kr/Article/E0047318) gives 1910–1945, used for `polityFrom` and `polityTo`. Q503585 identifies Korea under Japanese rule. Q188712 identifies the empire. The [textbook archived by 우리역사넷](https://contents.history.go.kr/front/ta/view.do?levelId=ta_h62_0040_0020_0010) describes the seizure of sovereignty and the Government-General. [광복절](https://encykorea.aks.ac.kr/Article/E0005138) dates liberation to 15 August 1945. The note explains why the 1945 map shows the pre-liberation situation. Check the wording against current authorized textbooks.

### Base survey

All decoded epochs from 1905 through 1945 are listed below. Each range in the first column is one epoch. Seoul, Pyongyang and Hoeryong share a component. Jeju has its own component in the same row. The Kwantung probe is Lüshun (121.26° E, 38.81° N). Neither Kwantung nor Manchukuo has a dedicated row here.

| Epochs                                                           | Peninsula and Jeju | Shenyang and Changchun | Lüshun  | Mainland component             |
| ---------------------------------------------------------------- | ------------------ | ---------------------- | ------- | ------------------------------ |
| 1905–07, 1908–10                                                 | Q28233             | Q8733                  | Q188712 | Separate                       |
| 1911                                                             | Q188712            | Q8733                  | Q188712 | Separate                       |
| 1912, 1913, 1914, 1915                                           | Q188712            | Q13426199              | Q188712 | Separate                       |
| 1916                                                             | Q188712            | Q175379                | Q188712 | Separate                       |
| 1917, 1918, 1919, 1920–21, 1922–23, 1924–25, 1926, 1927, 1928    | Q188712            | Unassigned             | Q188712 | Separate                       |
| 1929                                                             | Q188712            | Q31113                 | Q188712 | Separate                       |
| 1930–31                                                          | Q188712            | Q13426199              | Q188712 | Separate                       |
| 1932–35, 1936–37, 1938, 1939, 1940, 1941, 1942, 1943, 1944, 1945 | Q188712            | Q188712                | Q188712 | Joined to Manchuria and Lüshun |

### How relabel works

The 27 affected epochs run from 1911 through 1945 inclusive. The 1908–10 epoch still shows the Korean Empire. The [1946 recipes](overlay-1946.md) take over in 1946.

Through 1931, `wholePartsThrough` transfers the two intersecting Q188712 components intact. Cutting the simplified frontier again would leave 24 detached fragments in 1911 and 25 in 1920. From 1932 the same mask cuts the joined mainland along the rivers. The remainder keeps Q188712 and its properties.

Ulleungdo has no base polygon in any surveyed epoch. The `includeIsland` place anchor selects the closed Natural Earth 10m coastline containing its Wikidata point using the existing island assembler. Validation checks for overlap with any base land. This one extra component adds **73.06 km²**. [울릉군](https://encykorea.aks.ac.kr/Article/E0040438) documents the island's administration. The fixed Korean label for 독도 remains untouched.

### Anchors and evidence

Teal shows the selection, purple the base, green the river paths and red dashes unsupported construction joins. The recipe links the Wikidata P625 locators. No historical map was traced.

| Chain                                                                           | Evidence and limits                                                                                                                                                                                                             |
| ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 황금평 → 압록강 하류 → 삭주 수풍 → gap → 벽동 → 압록강 중·상류                  | [압록강](https://encykorea.aks.ac.kr/Article/E0035176) describes the frontier. Both Natural Earth Yalu row:978 parts and the unsupported reservoir link come from [the northern mask](../../data-src/overlay/soviet-1946.json). |
| 백두산 천지 → 두만강 → 녹둔도                                                   | Both headwater joins via the lake are unsupported. Follow the Natural Earth [두만강](https://encykorea.aks.ac.kr/Article/E0016995) past Hoeryong. Review the headwaters and both mouths.                                        |
| 울릉도 → 대한해협 → 태종대 → 통영 홍도 → 남해 → 이어도 → 황해 → 서한만 → 황금평 | The [southern closure](../../data-src/overlay/usamgik-1946.json) includes Jeju and avoids Tsushima. The offshore lines select components and have no maritime boundary meaning.                                                 |

The mask triggers the 50% warning at **72.26%** unsupported. The displayed share is **0%** through 1931 and **2.49–2.50%** thereafter. Check the separate 1911 and joined 1932 SVGs before approval.

### Point checks

Full epochs were decoded and checked with mergeYear and D3 geoContains. The [offline tests](../../tests/japanese-rule.test.ts) use regional Q188712 excerpts for 1911, 1920, 1940 and 1945.

| Sites                                                        | All affected epochs                         |
| ------------------------------------------------------------ | ------------------------------------------- |
| 서울, 부산, 평양, 회령, 신의주 (124.45, 40.05), 제주, 울릉도 | Q503585                                     |
| Shenyang, Changchun                                          | Original assignment, including gaps above   |
| Lüshun, Tokyo, Taipei, southern Sakhalin                     | Q188712                                     |
| Tsushima, Dokdo                                              | No base assignment at the probes, unchanged |

**Sinuiju limitation.** The southeast probe lies within the [published city coordinate ranges](https://waks.aks.ac.kr/dir/searchSubj.aspx?curPage=31&fq=%EB%B6%84%EB%A5%98_%EC%8B%9C%EB%8C%802_fct%3A%ED%98%84%EB%8C%80%2F%ED%98%84+%EB%8C%80&pageSize=100&sType=&sWord=&secType=&sort=). The [1946 test](../../tests/korea-1946.test.ts) uses 124.4, 40.1. Through 1931 that point falls in the Manchurian row or gap listed above, outside Q188712. A Q188712-only relabel cannot move it. From 1932 it selects Q503585. Review this inherited simplification separately.

### Yalu–Tumen slivers

All 27 epochs have **0 km²** intersection between the remainder and selection, and **0 km²** symmetric difference between their union and the original plus Ulleungdo. No detached remnants from the cut. No size threshold was applied.

For comparison with 7-1, intersect the outputs with the separate 1948 base rows using polygon-clipping. Reverse the resulting rings for D3 spherical area with radius 6,371 km. These differences measure disagreement with another simplified epoch.

| Years   | Comparison                         | Pieces | Total km² | Largest km² |
| ------- | ---------------------------------- | -----: | --------: | ----------: |
| 1917–28 | Korea inside 1948 Q17427           |      1 |     26.42 |       26.42 |
| 1932–45 | Remaining Q188712 inside 1948 Q423 |     24 |  1,097.91 |      271.84 |
| 1932–45 | Korea inside 1948 Q17427           |     24 |  1,317.69 |      279.04 |

All other years for these comparisons give zero, as does Korea inside 1948 Q15180 throughout. Review the upper Tumen, Baekdu, reservoir and estuary differences. Run `npm run build:data` before `npm run review:overlay`. Compare `?year=1911&camera=38,127.5,0.35` with 1910, 1920, 1931, 1932, 1945 and 1946. [Credits and change notice](../licenses.md) apply.
