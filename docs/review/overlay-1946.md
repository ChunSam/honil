**Approved by the human reviewer on 2026-12-15 (`reviewed: true`) for `usamgik-1946` and `soviet-1946`.**

## Korea under military administration · 1946–1947

Both recipes have confidence **2**, no theory switch and no human approval. The dates select the two affected Cliopatria epochs. [미소군정기](https://encykorea.aks.ac.kr/Article/E0019962) dates the administrations to 1945–48 and identifies the 38th parallel. The base represents the whole peninsula under Japan in 1945 and shows separate Korean states in 1948. Neither year changes here.

- [미군정](overlay/usamgik-1946.svg) · [recipe](../../data-src/overlay/usamgik-1946.json) · [Q484104](https://www.wikidata.org/wiki/Q484104). [미군정청](https://encykorea.aks.ac.kr/Article/E0019891) names the office 재조선미육군사령부군정청 and describes US military government south of 38° N until August 1948. The short label describes the administration. The note names the office.
- [소련군정](overlay/soviet-1946.svg) · [recipe](../../data-src/overlay/soviet-1946.json) · [Q15242873](https://www.wikidata.org/wiki/Q15242873). The encyclopedia uses 소련군정 in [미소군정기](https://encykorea.aks.ac.kr/Article/E0019962). Wikidata identifies the Soviet Civil Administration as 소련 민정청. The broader label spans the February 1946 formation and February 1947 reorganization of the [북조선임시인민위원회](https://encykorea.aks.ac.kr/Article/E0070131). Neither committee name fits both years. Check the terminology against current authorized textbooks.

The panel uses `polityFrom` and `polityTo` for each administration’s lifespan (1945–1948) and `from` and `to` for the mapped boundary (1946–1947).

### How relabel works

Each target component is intersected with the mask for the new feature and differenced against that same mask for the original polity, which retains its properties. Inherited edges stay solid, new edges take the mask's evidence status, and validation compares actual intersections independently for each epoch so the two construction masks can overlap.

### Anchors and evidence

The SVGs show the 1946 intersections in teal and the base in purple. Red dashes and green strokes describe the mask. Each recipe links the Wikidata Earth P625 locators. These are construction points, with no claim that the occupation perimeter passed through the islands. No historical map was traced.

| Mask                      | Anchors in traversal order                                     | Evidence and limits                                                                                                                                                                                                                                                                                                         |
| ------------------------- | -------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| South · northern crossing | 서한만 → 동해 → 울릉도                                         | The first join passes north of both base edges. The [38th parallel](https://encykorea.aks.ac.kr/Article/E0019891) is the documentary reference. The map retains both simplified base edges, including their slight mismatch.                                                                                                |
| South · offshore          | 대한해협 → 태종대 → 통영 홍도 → 남해 → 이어도 → 황해 → 서한만  | These unsupported joins enclose the southern mainland and Jeju. Neither main Tsushima coastline polygon in Natural Earth 10m intersects the mask. Only two Q30 components intersect, both in full.                                                                                                                          |
| North · west              | 황금평 → 압록강 하류 → 삭주 수풍 → gap → 벽동 → 압록강 중·상류 | [압록강](https://encykorea.aks.ac.kr/Article/E0035176) identifies the frontier and towns. Use both parts of Natural Earth 10m Yalu row:978 and the unsupported reservoir join from [the Joseon recipe](../../data-src/overlay/joseon-1449.json). The lower reach extends past 신의주 to avoid placing the city on a vertex. |
| North · headwaters        | 백두산 천지 (128.057, 42.006)                                  | Both projection connectors via the lake are unsupported. This narrows the older 혜산–회령 gap to the mapped river ends (128.0906, 41.9175 and 128.1934, 41.9622). Review this uncertain route.                                                                                                                              |
| North · east and return   | 두만강 → 녹둔도 → 울릉도 → 소청도 → 서한만 → 황금평            | [두만강](https://encykorea.aks.ac.kr/Article/E0016995) describes the international boundary. Follow Natural Earth Tumen past 회령. Close across the south below the base divide. Only the river and its approaches cut Q15180.                                                                                              |

| Both years | Unsupported mask perimeter | Unsupported displayed perimeter |
| ---------- | -------------------------: | ------------------------------: |
| 미군정     |                    100.00% |                           0.00% |
| 소련군정   |                     59.71% |                           3.88% |

Both masks trigger the 50% warning because the construction joins count in full. The panel uses spherical lengths after clipping. The three remaining uncertain stretches are the Yalu estuary, the reservoir and the Baekdu gap.

### Point checks

I used the decoded full epochs, mergeYear and D3 geoContains. The [offline test](../../tests/korea-1946.test.ts) repeats the checks on cited regional excerpts. Tsushima has no base assignment at the probe.

| Sites                                | 1946      | 1947      |
| ------------------------------------ | --------- | --------- |
| 서울, 부산, 제주, 광주               | 미군정    | 미군정    |
| 평양, 원산, 함흥, 신의주, 회령       | 소련군정  | 소련군정  |
| Shenyang, Yanji, Harbin, Vladivostok | Q15180    | Q15180    |
| Tokyo, Okinawa, Kyushu               | Q30       | Q30       |
| Tsushima                             | unchanged | unchanged |

### Yalu–Tumen slivers

Both years give identical results. The intersection and remainder share **0 km²** and their union differs from the input by **0 km²** for each target (polygon-clipping intersection and symmetric difference). There are no detached leftovers from the mainland cut. All 43 Soviet components remain. The US retains 61 of 63 components in 1946 and 37 of 39 in 1947.

For an independent check, intersect the outputs with the first separate **1948** base rows on either side. Measure each polygon with D3 spherical area after reversing clipping winding, radius 6,371 km. These are discrepancies against a coarse neighboring epoch. They cannot establish which bank a site occupied in 1946. The 1948 outline even places the 신의주 probe west of Q423.

| Comparison                              | Pieces | Total km² | Largest km² |
| --------------------------------------- | -----: | --------: | ----------: |
| Remaining Q15180 inside 1948 Q423       |     25 |  1,128.97 |      271.84 |
| 소련군정 inside 1948 Q17427 (Manchuria) |     24 |  1,320.48 |      279.04 |
| 소련군정 inside 1948 Q15180             |      0 |         0 |           0 |

The largest differences lie near the upper Tumen and Baekdu. Review the river alignment, the reservoir gap and both mouths before approval. Comparing against all space outside Q423 would count 1,476.32 km², including shoreline differences. No area threshold was used to discard pieces.

Run `npm run build:data` before validation and `npm run review:overlay` to regenerate the SVGs. Compare `?year=1946&camera=38,127.5,0.35` with 1945, 1947 and 1948. [Credits and change notice](../licenses.md) apply.
