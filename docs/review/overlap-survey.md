# Honil · Duplicate fills across the entire slider

**Recommendation.** Resolve direct composite membership during data preparation. Draw the members, retain the composite as panel context, and fill only its uncovered remainder. Keep unresolved third-party conflicts visible for review. No production code, source data or Git state changed.

**Scale.** In the default map, 334 of 853 qualifying name pairs are direct members, yet they account for 99.892% of accumulated pairwise overlap. All 40 largest are in this class. Every shipped composite has drawn members. Even so, dropping every composite would remove some unique fill. The largest single-group loss is 13,936 km² for the Holy Roman Empire in 1431–1439.

## Inputs and definitions

- The [pinned README](https://github.com/Seshat-Global-History-Databank/cliopatria/blob/04b4e06bb4cce4f4834a057efbd23d4453619256/README.md#data-description) gives the types, inclusive dates and EPSG:6933 area convention. The [paper, Data Records after Table 2](https://pmc.ncbi.nlm.nih.gov/articles/PMC11822181/) describes parenthesized composites, the two directions of membership, and intentional duplication of member polygons. Treat membership as data about a particular period. A composite can itself be a member.
- The pin has 13,246 records. Of 12,869 POLITY rows, 11,504 are ordinary and 1,365 have both outer parentheses and nonempty Components. Of those composites 89 also have MemberOf. The 377 RELATION rows are excluded by build-epochs. They comprise 169 “nominally subject to”, 47 other “subject to”, 122 “Alliance between” and 39 “Personal union of”. All four patterns contribute **zero** shipped fills, including the Goryeo–Great Jin relationship. All 1,365 shipped composites have plain (X) names.
- Used all 506 existing epoch files through toPolities. Verified order, count, source name, date bounds and Wikidata against active raw POLITY records in each epoch. Reattached raw indices for analysis because selectPolities discards membership. Compared unmerged base with runtimeOverlays(features,false) and mergeYear using reviewed recipes (19 of 21). Split on recipe, wholePartsThrough and theory boundaries. There are 522 default intervals and 13 additional alternative intervals. The three alternative periods are disjoint. Base and alternative data are never added to default totals.
- The UI visits 5,024 years, −3000 through −1 and 1 through 2024. Negative years are BCE. Both endpoints count. The epoch ending at zero is reported through −1 per src/timeline/year.ts. A **row pair** is an unordered pair of feature versions, distinguished by raw row, overlay key and decoded geometry. A **pair interval** counts a row pair once per slice, even when unrelated boundaries change. A **name pair** groups by class and unordered source names (merged names for overlays), preserving parentheses. Korean names follow the tooltip, including relabel precedence and source fallback. Names and IDs alone can conflate distinct entities.
- Tested every bounding-box candidate using Shapely 2.0.7 STRtree and polygon intersection in lon/lat, respecting holes and multipart geometry. Measured the resulting footprints after densifying to ≤0.05° and projecting to equal-area EPSG:6933 with pyproj 3.6.1. No ring edge jumped over 180°. GEOS make_valid repaired 72 of 12,929 distinct input versions in memory, ignoring collapsed linework. All resulting areas were positive. This measures the shipped vector footprints. Triangulation, spherical edges, altitude, stroke widths and occlusion can change the visible result. No visual browser test was run. Tiny discrepancies near thresholds are sensitive to these conventions.
- Include a pair if overlap **>1% of the smaller feature OR >5,000 km²**, before rounding. Exclude pure edge contacts. For coverage, intersect the group with the union of **all** active direct members, even below threshold. The residual is computed by difference to avoid double-counting. Mkm² means one million km². Score sums intersection Mkm² × selectable years over qualifying intervals. Multiple layers can count the same land several times. This is a ranking of duplication, never a territorial area estimate.
- **d** takes priority for overlay versus base (including source=overlay clipOnly and relabel outputs). Zero overlay–overlay pairs qualified. **a** requires a direct semicolon-delimited exact source-name link in Components or MemberOf in either direction. All qualifying a pairs matched both fields. **b** includes any other pair involving a group, so “non-member” means no direct link. **c** has two ordinary rows. Geometry alone cannot establish whether a b or c overlap is intentional, disputed or introduced by simplification.
- East Asia is a deliberately broad rectangular screen, 73–150°E and 17–56°N. The peninsula vicinity uses 124–131.95°E and 33–43.2°N. Require positive area of the **intersection itself** inside the window. These boxes include neighbors such as parts of India and Russia. The regional summary counts worldwide pair areas for the selected hits. Clipped measurements are supplied separately.

## Counts

### Unmerged base

| Class | Name pairs | Row pairs | Pair intervals | Pair-years | Mkm²·yr     | Share    |
| ----- | ---------- | --------- | -------------- | ---------- | ----------- | -------- |
| a     | 334        | 5168      | 6833           | 42771      | 10,903.6180 | 99.897%  |
| b     | 110        | 786       | 902            | 4758       | 2.1095      | 0.019%   |
| c     | 407        | 1541      | 2815           | 16422      | 9.1227      | 0.084%   |
| d     | 0          | 0         | 0              | 0          | 0.0000      | 0.000%   |
| all   | 851        | 7495      | 10550          | 63951      | 10,914.8502 | 100.000% |

### Production default

| Class | Name pairs | Row pairs | Pair intervals | Pair-years | Mkm²·yr     | Share    |
| ----- | ---------- | --------- | -------------- | ---------- | ----------- | -------- |
| a     | 334        | 5168      | 7103           | 42771      | 10,903.6180 | 99.892%  |
| b     | 110        | 786       | 927            | 4758       | 2.1095      | 0.019%   |
| c     | 407        | 1541      | 2901           | 16422      | 9.1227      | 0.084%   |
| d     | 2          | 4         | 6              | 31         | 0.6003      | 0.005%   |
| all   | 853        | 7499      | 10937          | 63982      | 10,915.4505 | 100.000% |

### Production default, East Asia window

| Class | Name pairs | Row pairs | Pair intervals | Pair-years | Mkm²·yr    | Share    |
| ----- | ---------- | --------- | -------------- | ---------- | ---------- | -------- |
| a     | 110        | 800       | 1242           | 12651      | 5,150.9855 | 99.966%  |
| b     | 1          | 14        | 14             | 32         | 0.0067     | 0.000%   |
| c     | 39         | 87        | 264            | 3096       | 1.1516     | 0.022%   |
| d     | 2          | 4         | 6              | 31         | 0.6003     | 0.012%   |
| all   | 152        | 905       | 1526           | 15810      | 5,152.7441 | 100.000% |

Default years with any hit 3104 of 5,024. Default intervals with hits 485 of 522.

## Global top 40 by source-name pair

Means use qualifying pair-years only. Parentheses identify composites even when the Korean display names coincide. See the second ranking below for individual row versions.

| Rank | Class | First                                                    | Second                                                                      | Years                                     | Pair-years | Mean Mkm² | Mkm²·yr     |
| ---- | ----- | -------------------------------------------------------- | --------------------------------------------------------------------------- | ----------------------------------------- | ---------- | --------- | ----------- |
| 1    | a     | 스페인 제국 · (Spanish Empire)                           | 스페인 제국 · Spanish Empire                                                | 1516–1518, 1521–1872, 1877–1879           | 358        | 5.744770  | 2056.627705 |
| 2    | a     | 대영제국 · (British Empire)                              | 대영제국 · British Colonial Empire                                          | 1706–1999                                 | 294        | 3.142826  | 923.990849  |
| 3    | a     | 포르투갈 제국 · (Portuguese Empire)                      | 포르투갈 제국 · Portuguese Empire                                           | 1502–1581, 1619–1621, 1640–1823           | 267        | 2.488204  | 664.350555  |
| 4    | a     | 러시아 · (Russian Federation)                            | 러시아 · Russian Federation                                                 | 1992–2024                                 | 33         | 16.923280 | 558.468225  |
| 5    | a     | 대영제국 · (British Empire)                              | 아프리카 분할 · British Africa                                              | 1885–1960                                 | 76         | 6.777146  | 515.063105  |
| 6    | a     | 프랑스 제3공화국 · (French Third Republic)               | 프랑스령 아프리카 · French Africa                                           | 1871–1939                                 | 69         | 6.417876  | 442.833422  |
| 7    | a     | 대영제국 · (British Empire)                              | 영국령 인도 제국 · British Raj                                              | 1859–1947                                 | 89         | 4.627466  | 411.844497  |
| 8    | a     | 신성 로마 제국 · (Holy Roman Empire)                     | 신성 로마 제국 · Holy Roman Empire                                          | 962–1259, 1619–1621                       | 301        | 0.826928  | 248.905273  |
| 9    | a     | 프랑크 왕국 · (Kingdom of the Franks)                    | 프랑크 왕국 · Kingdom of the Franks                                         | 462–849                                   | 388        | 0.638523  | 247.746821  |
| 10   | a     | 스페인 제국 · (Spanish Empire)                           | 스페인, 스페인 왕정복고, 조제프 보나파르트 치하의 스페인 · Kingdom of Spain | 1516–1581, 1640–1872, 1877–1931           | 354        | 0.663302  | 234.808937  |
| 11   | a     | 프랑스 왕국 · (Kingdom of France)                        | 프랑스 왕국 · Kingdom of France                                             | 990–1791                                  | 802        | 0.265411  | 212.859440  |
| 12   | a     | 신성 로마 제국 · (Holy Roman Empire)                     | 신성 로마 제국 · Holy Roman Empire Minor States                             | 1260–1806                                 | 547        | 0.338463  | 185.139000  |
| 13   | a     | 대영제국 · (British Empire)                              | 영국 동인도 회사 · British East India Company                               | 1757–1858                                 | 102        | 1.811789  | 184.802431  |
| 14   | a     | 네덜란드 · (Netherlands)                                 | 네덜란드령 동인도 · Dutch East Indies                                       | 1811, 1814–1942, 1946–1949                | 134        | 1.183349  | 158.568809  |
| 15   | a     | 프랑스 제4공화국 · (French Fourth Republic)              | 프랑스령 아프리카 · French Africa                                           | 1945–1957                                 | 13         | 11.368741 | 147.793636  |
| 16   | a     | 칼마르 동맹 · (Kalmar Union)                             | 칼마르 동맹 · Kalmar Union                                                  | 1402–1525                                 | 124        | 1.091583  | 135.356296  |
| 17   | a     | 잉글랜드 왕국 · (Kingdom of England)                     | 잉글랜드 왕국 · Kingdom of England                                          | 936–1017, 1046–1071, 1210–1652, 1662–1708 | 598        | 0.211896  | 126.713595  |
| 18   | a     | 프랑크 왕국 · (Carolingian Empire)                       | 프랑크 왕국 · (Kingdom of the Franks)                                       | 718–849                                   | 132        | 0.955346  | 126.105672  |
| 19   | a     | 프랑크 왕국 · (Carolingian Empire)                       | 프랑크 왕국 · Kingdom of the Franks                                         | 718–849                                   | 132        | 0.955346  | 126.105672  |
| 20   | a     | 오스트리아 대공국, 합스부르크 제국 · (Habsburg Monarchy) | 오스트리아 대공국, 합스부르크 제국 · Habsburg Monarchy                      | 1487–1506, 1516–1805                      | 310        | 0.394761  | 122.375834  |
| 21   | a     | 프랑크 왕국 · (Kingdom of the Franks)                    | 프랑크 왕국 · (Merovingian Empire)                                          | 462–717                                   | 256        | 0.475155  | 121.639610  |
| 22   | a     | 프랑크 왕국 · (Merovingian Empire)                       | 프랑크 왕국 · Kingdom of the Franks                                         | 462–717                                   | 256        | 0.475155  | 121.639610  |
| 23   | a     | 전국 시대 · (Warring States China)                       | 초 · Chu                                                                    | -480–-224                                 | 257        | 0.447839  | 115.094724  |
| 24   | a     | 마케도니아 왕국 · (Macedonian Empire)                    | 마케도니아 왕국 · Macedonian Empire                                         | -675–-292                                 | 384        | 0.249144  | 95.671300   |
| 25   | a     | 춘추 시대 제후국 · (Spring and Autumn States)            | 초 · Chu                                                                    | -750–-481                                 | 270        | 0.352439  | 95.158570   |
| 26   | a     | 델리 술탄 왕조 · (Delhi Sultanate)                       | 노예 왕조 · Mamluk Dynasty                                                  | 1210–1293                                 | 84         | 1.066882  | 89.618095   |
| 27   | a     | 포르투갈 제국 · (Portuguese Empire)                      | 포르투갈 왕국 · Kingdom of Portugal                                         | 1502–1581, 1640–1910                      | 351        | 0.238249  | 83.625420   |
| 28   | a     | 델리 술탄 왕조 · (Delhi Sultanate)                       | 투글루크 왕조 · Tughlaq Dynasty                                             | 1326–1414                                 | 89         | 0.928377  | 82.625512   |
| 29   | a     | 전국 시대 · (Warring States China)                       | 진(秦) · Qin                                                                | -480–-219                                 | 262        | 0.301811  | 79.074446   |
| 30   | a     | 대영제국 · (British Empire)                              | 영국령 골드코스트 · British Gold Coast                                      | 1873–1960                                 | 88         | 0.793064  | 69.789655   |
| 31   | a     | 폴란드 왕국 · (Kingdom of Poland)                        | 폴란드 왕국 · Kingdom of Poland                                             | 962–1138, 1305–1449                       | 322        | 0.210454  | 67.766299   |
| 32   | a     | 대영제국 · (British Empire)                              | 그레이트브리튼 아일랜드 연합왕국, 영국 · United Kingdom                     | 1803–1999                                 | 197        | 0.312627  | 61.587510   |
| 33   | a     | 서프랑크 왕국 · (Carolingian Empire)                     | 서프랑크 왕국 · West Franks                                                 | 850–989                                   | 140        | 0.437228  | 61.211868   |
| 34   | a     | 대영제국 · (British Empire)                              | 대영제국 · British Empire                                                   | 1803–1968                                 | 166        | 0.323881  | 53.764186   |
| 35   | a     | 진랍 · (Chenla)                                          | 진랍 · Chenla                                                               | 555–717                                   | 163        | 0.318514  | 51.917755   |
| 36   | a     | 대영제국 · (British Empire)                              | 케이프 식민지 · British Cape Colony                                         | 1796–1884                                 | 89         | 0.569910  | 50.721981   |
| 37   | a     | 춘추 시대 제후국 · (Spring and Autumn States)            | 오(춘추) · Wu                                                               | -750–-481                                 | 270        | 0.185464  | 50.075270   |
| 38   | a     | 비시 프랑스 · (Vichy France)                             | 프랑스령 아프리카 · French Africa                                           | 1940–1944                                 | 5          | 9.926402  | 49.632008   |
| 39   | a     | 스페인 제국 · (Spanish Empire)                           | 이베리아 연합 · Iberian Union                                               | 1582–1639                                 | 58         | 0.799435  | 46.367211   |
| 40   | a     | 프랑스 제3공화국 · (French Third Republic)               | 프랑스 제3공화국 · French Third Republic                                    | 1871–1939                                 | 69         | 0.630665  | 43.515851   |

## Case study · Q242115

| Interval | Group Mkm² | Members | Covered % | Residual km² | Exclusive km² |
| -------- | ---------- | ------- | --------- | ------------ | ------------- |
| 911–921  | 2.990616   | 10      | 99.9427   | 1712.88      | 1712.88       |
| 922–925  | 2.990993   | 9       | 99.9427   | 1712.88      | 1712.88       |
| 926–935  | 2.990113   | 7       | 99.9442   | 1667.76      | 1667.76       |
| 936–946  | 2.829409   | 8       | 99.9343   | 1860.01      | 1860.01       |
| 947–959  | 2.767134   | 7       | 99.9398   | 1667.07      | 1667.07       |
| 960      | 2.767881   | 7       | 99.9402   | 1655.40      | 1655.40       |
| 961      | 1.865247   | 6       | 99.9638   | 675.18       | 675.18        |
| 962–969  | 1.865247   | 6       | 99.9638   | 675.18       | 675.18        |
| 970–979  | 1.187506   | 4       | 99.9592   | 483.95       | 483.95        |

| 936–946 member            | ID       | Intersection km² | Smaller % |
| ------------------------- | -------- | ---------------- | --------- |
| 민 · Min                  | Q1192067 | 122,666.71       | 100.000   |
| 남한(南漢) · Southern Han | Q1198071 | 322,794.06       | 99.960    |
| 오월 · Wuyue              | Q1193822 | 124,140.41       | 99.965    |
| 오(십국) · Southern Wu    | Q1323195 | 374,668.24       | 99.987    |
| 초 · Southern Chu         | Q1192347 | 416,441.05       | 100.000   |
| 후진 · Later Jin          | Q1154540 | 789,527.89       | 100.000   |
| 후촉 · Later Shu          | Q526507  | 606,653.58       | 100.000   |
| 형남 · Jingnan            | Q1325075 | 71,055.72        | 100.000   |

In 946 the decoded composite spans 2.829409 Mkm². Eight members cover 2.827549 Mkm². The source calls Q1323195 Southern Wu (오(십국)) here and shows Southern Tang separately from 960 in this composite. Jingnan (형남) is the eighth member. Removing the composite outright would leave 1,860 km² without another polity fill. The data do not establish that these fragments represent separately governed land.

## East Asia and the peninsula

The four Chinese composites contribute 17 Spring and Autumn, 19 Warring States, 18 Eighteen Kingdoms and 18 Five Dynasties member name pairs in the window. The only b pair here is the British Empire versus Danish India. A major c example is Anti-Kuomintang Coalition versus Republic of China in 1930–1931, about 340,617 km². Many smaller c hits clear only the relative cutoff.

### Production overlay conflicts

| Years    | Pair          | Default km² | Smaller share |             Alternative km² |
| -------- | ------------- | ----------: | ------------: | --------------------------: |
| 676–681  | 신라 × 당나라 |      48,329 |        39.63% | 33,136 with 예성강 (31.68%) |
| 983–993  | 고려 × 요나라 |      10,097 |         7.18% |                           — |
| 996–1009 | 고려 × 요나라 |      14,231 |         9.82% |                           — |

All six default pair intervals fall in these three periods. The two Goryeo periods span three distinct row pairs. The 예성강 option changes the first footprint, adding one distinct row pair across all choices (7,500 total). All 13 alternative-slice comparisons including all unchanged hits are in the CSV files. Neither the Lelang nor Goguryeo switch adds a qualifying pair. Smaller contacts, including Gaya–Silla and Joseon–Ming, remain in below.csv. See docs/review/overlay-silla-north.md and docs/review/overlay-goryeo.md before changing reviewed geometry.

### Every peninsula-window hit

The six a pairs catch neighboring territory. For example the Yan intersection reaches the western edge at 124–124.84°E and the Russian one reaches the northeast corner at 130.54–131.95°E. A window hit alone says nothing about sovereignty over Korea. The two d pairs above are the priority for Korean display review.

| Rank | Class | First                              | Second                      | Years             | Pair-years | Mean Mkm² | Mkm²·yr    | Peak EA km²  | Peak KR km² |
| ---- | ----- | ---------------------------------- | --------------------------- | ----------------- | ---------- | --------- | ---------- | ------------ | ----------- |
| 1    | a     | 러시아 · (Russian Federation)      | 러시아 · Russian Federation | 1992–2024         | 33         | 16.923280 | 558.468225 | 2,996,876.82 | 3,588.31    |
| 2    | a     | 전국 시대 · (Warring States China) | 연 · Yan                    | -291–-223         | 69         | 0.105684  | 7.292186   | 105,683.86   | 7,169.17    |
| 3    | a     | 전국 시대 · (Warring States China) | 진(秦) · Qin                | -222–-219         | 4          | 1.523906  | 6.095622   | 1,523,905.51 | 7,169.17    |
| 4    | a     | 십팔국 · (Eighteen Kingdoms)       | 한나라 · Han Dynasty        | -203              | 1          | 1.310056  | 1.310056   | 1,310,055.68 | 7,169.17    |
| 5    | d     | 요나라 · Liao Dynasty              | 고려 · 고려                 | 983–993, 996–1009 | 25         | 0.012412  | 0.310300   | 14,230.68    | 14,230.68   |
| 6    | d     | 당나라 · Tang Dynasty              | 신라 · 신라                 | 676–681           | 6          | 0.048329  | 0.289975   | 48,329.17    | 48,329.17   |
| 7    | a     | 십팔국 · (Eighteen Kingdoms)       | 요동국 · Liaodong           | -206–-204         | 3          | 0.070284  | 0.210853   | 70,284.47    | 7,169.17    |
| 8    | a     | 십팔국 · (Eighteen Kingdoms)       | 연(초한전쟁) · Yan          | -208–-207         | 2          | 0.105024  | 0.210048   | 105,023.86   | 7,169.17    |

### All East Asia hits by source-name pair

All qualifying periods shown. Global mean and score refer to the entire pair during these intervals. EA and KR peaks are clipped to their respective windows. Exact per-interval values including base and alternatives are in [east.csv](east.csv).

| Rank | Class | First                                              | Second                                          | Years                           | Pair-years | Mean Mkm² | Mkm²·yr     | Peak EA km²  | Peak KR km² |
| ---- | ----- | -------------------------------------------------- | ----------------------------------------------- | ------------------------------- | ---------- | --------- | ----------- | ------------ | ----------- |
| 1    | a     | 스페인 제국 · (Spanish Empire)                     | 스페인 제국 · Spanish Empire                    | 1579–1872                       | 294        | 6.372790  | 1873.600211 | 40,381.20    | 0.00        |
| 2    | a     | 대영제국 · (British Empire)                        | 대영제국 · British Colonial Empire              | 1709–1756, 1825–1942, 1946–1999 | 220        | 3.871811  | 851.798450  | 20,898.72    | 0.00        |
| 3    | a     | 러시아 · (Russian Federation)                      | 러시아 · Russian Federation                     | 1992–2024                       | 33         | 16.923280 | 558.468225  | 2,996,876.82 | 3,588.31    |
| 4    | a     | 대영제국 · (British Empire)                        | 영국령 인도 제국 · British Raj                  | 1859–1947                       | 89         | 4.627466  | 411.844497  | 3,248,505.54 | 0.00        |
| 5    | a     | 대영제국 · (British Empire)                        | 영국 동인도 회사 · British East India Company   | 1757–1858                       | 102        | 1.811789  | 184.802431  | 2,538,732.98 | 0.00        |
| 6    | a     | 전국 시대 · (Warring States China)                 | 초 · Chu                                        | -480–-224                       | 257        | 0.447839  | 115.094724  | 588,928.48   | 0.00        |
| 7    | a     | 춘추 시대 제후국 · (Spring and Autumn States)      | 초 · Chu                                        | -750–-481                       | 270        | 0.352439  | 95.158570   | 352,439.15   | 0.00        |
| 8    | a     | 델리 술탄 왕조 · (Delhi Sultanate)                 | 노예 왕조 · Mamluk Dynasty                      | 1210–1293                       | 84         | 1.066882  | 89.618095   | 1,022,187.30 | 0.00        |
| 9    | a     | 마케도니아 왕국 · (Macedonian Empire)              | 마케도니아 왕국 · Macedonian Empire             | -323–-302                       | 22         | 3.829980  | 84.259555   | 156,857.70   | 0.00        |
| 10   | a     | 델리 술탄 왕조 · (Delhi Sultanate)                 | 투글루크 왕조 · Tughlaq Dynasty                 | 1326–1414                       | 89         | 0.928377  | 82.625512   | 1,642,746.74 | 0.00        |
| 11   | a     | 전국 시대 · (Warring States China)                 | 진(秦) · Qin                                    | -480–-219                       | 262        | 0.301811  | 79.074446   | 1,523,905.51 | 7,169.17    |
| 12   | a     | 춘추 시대 제후국 · (Spring and Autumn States)      | 오(춘추) · Wu                                   | -750–-481                       | 270        | 0.185464  | 50.075270   | 193,695.22   | 0.00        |
| 13   | a     | 십육대국 · (Mahajanapadas)                         | 시슈나가 왕조 · Magadha - Shaishunaga Dynasty   | -404–-351                       | 54         | 0.795584  | 42.961554   | 795,584.33   | 0.00        |
| 14   | a     | 프랑스 제3공화국 · (French Third Republic)         | 프랑스령 인도차이나 · French Indochina          | 1885–1939                       | 55         | 0.709066  | 38.998606   | 327,244.26   | 0.00        |
| 15   | a     | 델리 술탄 왕조 · (Delhi Sultanate)                 | 할지 왕조 · Khalji Dynasty                      | 1294–1325                       | 32         | 1.212301  | 38.793619   | 1,214,302.61 | 0.00        |
| 16   | a     | 춘추 시대 제후국 · (Spring and Autumn States)      | 진(晉) · Jin                                    | -750–-481                       | 270        | 0.140357  | 37.896341   | 152,164.73   | 0.00        |
| 17   | a     | 전국 시대 · (Warring States China)                 | 제나라 · Qi                                     | -480–-219                       | 262        | 0.110014  | 28.823792   | 129,173.94   | 0.00        |
| 18   | a     | 전국 시대 · (Warring States China)                 | 월나라 · Yue                                    | -480–-334                       | 147        | 0.188644  | 27.730697   | 194,106.04   | 0.00        |
| 19   | a     | 춘추 시대 제후국 · (Spring and Autumn States)      | 제나라 · Qi                                     | -750–-481                       | 270        | 0.097807  | 26.407964   | 101,827.08   | 0.00        |
| 20   | a     | 스페인 제국 · (Spanish Empire)                     | 스페인 왕정복고 · Kingdom of Spain              | 1877–1899                       | 23         | 1.118499  | 25.725476   | 34,324.36    | 0.00        |
| 21   | a     | 델리 술탄 왕조 · (Delhi Sultanate)                 | 로디 왕조 · Lodi Dynasty                        | 1453–1528                       | 76         | 0.319576  | 24.287789   | 435,951.15   | 0.00        |
| 22   | a     | 오대 십국 시대 · (Five Dynasties and Ten Kingdoms) | 후촉 · Later Shu                                | 936–969                         | 34         | 0.606297  | 20.614096   | 606,653.58   | 0.00        |
| 23   | a     | 오대 십국 시대 · (Five Dynasties and Ten Kingdoms) | 초 · Southern Chu                               | 911–959                         | 49         | 0.416520  | 20.409490   | 416,699.64   | 0.00        |
| 24   | a     | 오대 십국 시대 · (Five Dynasties and Ten Kingdoms) | 남한(南漢) · Southern Han                       | 911–979                         | 69         | 0.293375  | 20.242903   | 322,794.06   | 0.00        |
| 25   | a     | 오대 십국 시대 · (Five Dynasties and Ten Kingdoms) | 오(십국) · Southern Wu                          | 911–959                         | 49         | 0.406912  | 19.938690   | 496,202.54   | 0.00        |
| 26   | a     | 십육대국 · (Mahajanapadas)                         | 하리얀카 왕조 · Magadha - Haryanka Dynasty      | -500–-405                       | 96         | 0.196596  | 18.873193   | 335,042.24   | 0.00        |
| 27   | a     | 오대 십국 시대 · (Five Dynasties and Ten Kingdoms) | 후당 · Later Tang                               | 926–935                         | 10         | 1.556578  | 15.565783   | 1,556,578.32 | 0.00        |
| 28   | a     | 오대 십국 시대 · (Five Dynasties and Ten Kingdoms) | 남당 · Southern Tang                            | 960–979                         | 20         | 0.774725  | 15.494492   | 774,778.36   | 0.00        |
| 29   | a     | 전국 시대 · (Warring States China)                 | 연 · Yan                                        | -480–-223                       | 258        | 0.059859  | 15.443569   | 105,683.86   | 7,169.17    |
| 30   | a     | 전국 시대 · (Warring States China)                 | 위(魏) · Wei                                    | -404–-223                       | 182        | 0.083982  | 15.284796   | 96,808.06    | 0.00        |
| 31   | a     | 춘추 시대 제후국 · (Spring and Autumn States)      | 진(秦) · Qin                                    | -750–-481                       | 270        | 0.056499  | 15.254793   | 56,499.23    | 0.00        |
| 32   | a     | 춘추 시대 제후국 · (Spring and Autumn States)      | 연 · Yan                                        | -750–-481                       | 270        | 0.049666  | 13.409928   | 49,666.40    | 0.00        |
| 33   | a     | 오대 십국 시대 · (Five Dynasties and Ten Kingdoms) | 후량 · Later Liang Dynasty                      | 911–925                         | 15         | 0.793075  | 11.896130   | 793,172.59   | 0.00        |
| 34   | a     | 춘추 시대 제후국 · (Spring and Autumn States)      | 노나라 · Lu                                     | -750–-481                       | 270        | 0.043476  | 11.738584   | 43,476.24    | 0.00        |
| 35   | a     | 전국 시대 · (Warring States China)                 | 진(晉) · Jin                                    | -480–-405                       | 76         | 0.152193  | 11.566653   | 152,211.12   | 0.00        |
| 36   | a     | 오대 십국 시대 · (Five Dynasties and Ten Kingdoms) | 후한 · Later Han                                | 947–959                         | 13         | 0.789528  | 10.263863   | 789,527.89   | 0.00        |
| 37   | a     | 전국 시대 · (Warring States China)                 | 조 (전국) · Zhao                                | -404–-226                       | 179        | 0.055614  | 9.954833    | 66,469.80    | 0.00        |
| 38   | a     | 오대 십국 시대 · (Five Dynasties and Ten Kingdoms) | 후진 · Later Jin                                | 911–921, 936–946                | 22         | 0.430224  | 9.464927    | 789,527.89   | 0.00        |
| 39   | a     | 오대 십국 시대 · (Five Dynasties and Ten Kingdoms) | 전촉 · Former Shu                               | 911–925                         | 15         | 0.605536  | 9.083046    | 605,536.39   | 0.00        |
| 40   | a     | 오대 십국 시대 · (Five Dynasties and Ten Kingdoms) | 오월 · Wuyue                                    | 911–979                         | 69         | 0.124529  | 8.592518    | 125,140.67   | 0.00        |
| 41   | a     | 포르투갈 제국 · (Portuguese Empire)                | 포르투갈 제국 · Portuguese Colonies             | 1564–1661, 1670–1705, 1709–1910 | 336        | 0.024719  | 8.305545    | 677.97       | 0.00        |
| 42   | a     | 프랑스 제4공화국 · (French Fourth Republic)        | 프랑스령 인도차이나 · French Indochina          | 1945–1955                       | 11         | 0.718221  | 7.900434    | 325,217.26   | 0.00        |
| 43   | a     | 잉글랜드 왕국 · (Kingdom of England)               | 잉글랜드 해외 식민지 · English Colonial Empire  | 1662–1686, 1691–1708            | 43         | 0.179326  | 7.711022    | 688.25       | 0.00        |
| 44   | a     | 전국 시대 · (Warring States China)                 | 송(춘추 전국) · Song                            | -480–-285                       | 196        | 0.033645  | 6.594376    | 34,512.09    | 0.00        |
| 45   | a     | 춘추 시대 제후국 · (Spring and Autumn States)      | 송(춘추 전국) · Song                            | -750–-481                       | 270        | 0.022305  | 6.022229    | 22,304.55    | 0.00        |
| 46   | a     | 포르투갈 제국 · (Portuguese Empire)                | 포르투갈 제국 · Portuguese Empire               | 1529–1533, 1540–1563            | 29         | 0.201208  | 5.835030    | 1,383.64     | 0.00        |
| 47   | a     | 오대 십국 시대 · (Five Dynasties and Ten Kingdoms) | 민 · Min                                        | 911–946                         | 36         | 0.122667  | 4.416002    | 122,666.71   | 0.00        |
| 48   | a     | 전국 시대 · (Warring States China)                 | 노나라 · Lu                                     | -480–-248                       | 233        | 0.017912  | 4.173600    | 39,099.08    | 0.00        |
| 49   | a     | 델리 술탄 왕조 · (Delhi Sultanate)                 | 사이이드 왕조 · Sayyid Dynasty                  | 1415–1452                       | 38         | 0.089585  | 3.404239    | 89,585.23    | 0.00        |
| 50   | a     | 오대 십국 시대 · (Five Dynasties and Ten Kingdoms) | 형남 · Jingnan                                  | 926–969                         | 44         | 0.071102  | 3.128490    | 71,259.58    | 0.00        |
| 51   | a     | 비시 프랑스 · (Vichy France)                       | 프랑스령 인도차이나 · French Indochina          | 1940–1943                       | 4          | 0.765700  | 3.062799    | 327,024.07   | 0.00        |
| 52   | a     | 전국 시대 · (Warring States China)                 | 한(韓) · Han                                    | -404–-231                       | 174        | 0.017438  | 3.034244    | 22,722.23    | 0.00        |
| 53   | a     | 십팔국 · (Eighteen Kingdoms)                       | 한나라 · Han Dynasty                            | -206–-203                       | 4          | 0.667863  | 2.671453    | 1,310,055.68 | 7,169.17    |
| 54   | a     | 춘추 시대 제후국 · (Spring and Autumn States)      | 동주 · Eastern Zhou                             | -750–-481                       | 270        | 0.009740  | 2.629829    | 9,740.11     | 0.00        |
| 55   | a     | 네덜란드 공화국 · (Dutch Republic)                 | 네덜란드 동인도 회사 · Dutch East India Company | 1626–1661                       | 36         | 0.064166  | 2.309981    | 40,839.27    | 0.00        |
| 56   | a     | 춘추 시대 제후국 · (Spring and Autumn States)      | 위(衛) · Wey                                    | -750–-481                       | 270        | 0.007128  | 1.924647    | 7,160.98     | 0.00        |
| 57   | a     | 춘추 시대 제후국 · (Spring and Autumn States)      | 주(邾) · Zhu                                    | -750–-481                       | 270        | 0.006677  | 1.802904    | 6,677.42     | 0.00        |
| 58   | a     | 오대 십국 시대 · (Five Dynasties and Ten Kingdoms) | 기 · Qi Kingdom                                 | 911–925                         | 15         | 0.094993  | 1.424895    | 94,993.03    | 0.00        |
| 59   | a     | 십팔국 · (Eighteen Kingdoms)                       | 서초 · Western Chu                              | -208–-203                       | 6          | 0.235126  | 1.410756    | 354,609.16   | 0.00        |
| 60   | a     | 십육대국 · (Mahajanapadas)                         | 아사카 · Janapada of Aśmaka                     | -600–-351                       | 250        | 0.005622  | 1.405434    | 5,803.91     | 0.00        |
| 61   | a     | 춘추 시대 제후국 · (Spring and Autumn States)      | 정나라 · Zheng                                  | -750–-481                       | 270        | 0.005150  | 1.390451    | 5,149.82     | 0.00        |
| 62   | a     | 전국 시대 · (Warring States China)                 | 위(衛) · Wey                                    | -480–-248                       | 233        | 0.005956  | 1.387724    | 7,035.02     | 0.00        |
| 63   | a     | 춘추 시대 제후국 · (Spring and Autumn States)      | 진 (춘추, 陳) · Chen                            | -750–-481                       | 270        | 0.004825  | 1.302647    | 4,824.62     | 0.00        |
| 64   | a     | 전국 시대 · (Warring States China)                 | 동주 · Eastern Zhou                             | -480–-257                       | 224        | 0.005730  | 1.283425    | 9,740.11     | 0.00        |
| 65   | a     | 춘추 시대 제후국 · (Spring and Autumn States)      | 등 · Teng                                       | -750–-481                       | 270        | 0.004392  | 1.185765    | 4,391.72     | 0.00        |
| 66   | a     | 춘추 시대 제후국 · (Spring and Autumn States)      | Xu · Xu                                         | -750–-481                       | 270        | 0.004329  | 1.168759    | 4,328.74     | 0.00        |
| 67   | a     | 춘추 시대 제후국 · (Spring and Autumn States)      | 조 · Cao                                        | -750–-481                       | 270        | 0.004118  | 1.111941    | 4,118.30     | 0.00        |
| 68   | a     | 춘추 시대 제후국 · (Spring and Autumn States)      | 채나라 · Cai                                    | -750–-481                       | 270        | 0.003861  | 1.042432    | 3,860.86     | 0.00        |
| 69   | a     | 전국 시대 · (Warring States China)                 | 정나라 · Zheng                                  | -480–-367                       | 114        | 0.009031  | 1.029524    | 10,444.68    | 0.00        |
| 70   | a     | 십육대국 · (Mahajanapadas)                         | 마츠야 왕국 · Janapada of Matsya                | -600–-405                       | 196        | 0.005219  | 1.022927    | 5,219.02     | 0.00        |
| 71   | a     | 십육대국 · (Mahajanapadas)                         | 아반티 · Janapada of Avanti                     | -600–-405                       | 196        | 0.005210  | 1.021215    | 5,210.28     | 0.00        |
| 72   | a     | 십육대국 · (Mahajanapadas)                         | 수라세나 · Janapada of Surasena                 | -600–-405                       | 196        | 0.005156  | 1.010564    | 5,155.94     | 0.00        |
| 73   | a     | 십육대국 · (Mahajanapadas)                         | 쿠루 왕국 · Janapada of Kuru                    | -600–-405                       | 196        | 0.005144  | 1.008276    | 5,144.27     | 0.00        |
| 74   | a     | 십육대국 · (Mahajanapadas)                         | 판찰라 · Janapada of Pañcāla                    | -600–-405                       | 196        | 0.005067  | 0.993116    | 5,066.92     | 0.00        |
| 75   | a     | 오대 십국 시대 · (Five Dynasties and Ten Kingdoms) | 후주 · Later Zhou                               | 960                             | 1          | 0.901716  | 0.901716    | 901,715.55   | 0.00        |
| 76   | a     | 십육대국 · (Mahajanapadas)                         | 말라 · Janapada of Malla                        | -600–-451                       | 150        | 0.005540  | 0.830954    | 5,539.69     | 0.00        |
| 77   | a     | 전국 시대 · (Warring States China)                 | 중산국 · Zhongshan                              | -366–-292                       | 75         | 0.010699  | 0.802412    | 10,744.50    | 0.00        |
| 78   | a     | 십육대국 · (Mahajanapadas)                         | 카시 왕국 · Janapada of Kāśī                    | -600–-451                       | 150        | 0.005130  | 0.769485    | 5,129.90     | 0.00        |
| 79   | a     | 십육대국 · (Mahajanapadas)                         | 코살라 · Janapada of Kosala                     | -600–-451                       | 150        | 0.005095  | 0.764252    | 5,095.01     | 0.00        |
| 80   | a     | 오대 십국 시대 · (Five Dynasties and Ten Kingdoms) | 걸연 · Yan Kingdom                              | 911–921                         | 11         | 0.063395  | 0.697348    | 63,395.29    | 0.00        |
| 81   | c     | 중원전쟁 · Anti-Kuomintang Coalition               | 중화민국 대륙 시기 · Republic of China          | 1930–1931                       | 2          | 0.340617  | 0.681235    | 340,617.44   | 0.00        |
| 82   | a     | 십팔국 · (Eighteen Kingdoms)                       | 십팔국 · Linjiang                               | -206–-204                       | 3          | 0.216035  | 0.648104    | 216,034.53   | 0.00        |
| 83   | a     | 십육대국 · (Mahajanapadas)                         | 체디 · Janapada of Cedī                         | -600–-451                       | 150        | 0.004110  | 0.616563    | 4,110.42     | 0.00        |
| 84   | a     | 전국 시대 · (Warring States China)                 | Xu · Xu                                         | -480–-285                       | 196        | 0.003140  | 0.615477    | 4,328.74     | 0.00        |
| 85   | a     | 십육대국 · (Mahajanapadas)                         | 밧사 · Janapada of Vatsa                        | -600–-451                       | 150        | 0.004095  | 0.614199    | 4,094.66     | 0.00        |
| 86   | a     | 십육대국 · (Mahajanapadas)                         | 밧지 · Janapada of Vajji                        | -600–-481                       | 120        | 0.005049  | 0.605871    | 5,048.93     | 0.00        |
| 87   | a     | 십팔국 · (Eighteen Kingdoms)                       | 제(초한전쟁) · Qi Kingdom                       | -208–-204                       | 5          | 0.120802  | 0.604009    | 145,429.85   | 0.00        |
| 88   | a     | 십육대국 · (Mahajanapadas)                         | 앙가 · Janapada of Anga                         | -600–-501                       | 100        | 0.005604  | 0.560435    | 5,604.35     | 0.00        |
| 89   | a     | 오대 십국 시대 · (Five Dynasties and Ten Kingdoms) | 진(오대 십국) · Former Jin                      | 922–925                         | 4          | 0.135057  | 0.540230    | 135,057.49   | 0.00        |
| 90   | a     | 오대 십국 시대 · (Five Dynasties and Ten Kingdoms) | 북한(北漢) · Northern Han                       | 960–979                         | 20         | 0.026540  | 0.530803    | 26,617.46    | 0.00        |
| 91   | a     | 십육대국 · (Mahajanapadas)                         | 마가다 · Janapada of Magadha                    | -600–-501                       | 100        | 0.005135  | 0.513490    | 5,134.90     | 0.00        |
| 92   | a     | 십육대국 · (Mahajanapadas)                         | 캄보자 · Janapada of Kamboja                    | -600–-501                       | 100        | 0.005012  | 0.501177    | 4,738.54     | 0.00        |
| 93   | a     | 십육대국 · (Mahajanapadas)                         | 간다라 · Janapada of Gandhāra                   | -600–-501                       | 100        | 0.004995  | 0.499458    | 4,994.58     | 0.00        |
| 94   | a     | 전국 시대 · (Warring States China)                 | 주(邾) · Zhu                                    | -480–-405                       | 76         | 0.005920  | 0.449958    | 6,677.42     | 0.00        |
| 95   | a     | 십팔국 · (Eighteen Kingdoms)                       | 연(초한전쟁) · Yan                              | -208–-204                       | 5          | 0.067136  | 0.335679    | 105,023.86   | 7,169.17    |
| 96   | d     | 요나라 · Liao Dynasty                              | 고려 · 고려                                     | 983–993, 996–1009               | 25         | 0.012412  | 0.310300    | 14,230.68    | 14,230.68   |
| 97   | d     | 당나라 · Tang Dynasty                              | 신라 · 신라                                     | 676–681                         | 6          | 0.048329  | 0.289975    | 48,329.17    | 48,329.17   |
| 98   | a     | 십팔국 · (Eighteen Kingdoms)                       | 구강국 · Jiujiang                               | -206–-204                       | 3          | 0.087053  | 0.261159    | 87,052.92    | 0.00        |
| 99   | a     | 십팔국 · (Eighteen Kingdoms)                       | 한(韓, 초한전쟁) · Hán                          | -206–-204                       | 3          | 0.086561  | 0.259683    | 86,560.84    | 0.00        |
| 100  | a     | 십팔국 · (Eighteen Kingdoms)                       | 서위(초한전쟁) · Wei                            | -208–-204                       | 5          | 0.044886  | 0.224432    | 59,944.32    | 0.00        |
| 101  | a     | 십팔국 · (Eighteen Kingdoms)                       | 대 · Dai                                        | -208–-204                       | 5          | 0.044505  | 0.222527    | 57,111.34    | 0.00        |
| 102  | a     | 십팔국 · (Eighteen Kingdoms)                       | 요동국 · Liaodong                               | -206–-204                       | 3          | 0.070284  | 0.210853    | 70,284.47    | 7,169.17    |
| 103  | a     | 십팔국 · (Eighteen Kingdoms)                       | 십팔국 · Yong                                   | -206–-204                       | 3          | 0.061833  | 0.185498    | 61,832.52    | 0.00        |
| 104  | a     | 십팔국 · (Eighteen Kingdoms)                       | 교동국 · Jiaodong Kingdom                       | -206–-204                       | 3          | 0.050593  | 0.151778    | 50,592.67    | 0.00        |
| 105  | a     | 십육대국 · (Mahajanapadas)                         | 십육대국 · Mahajanapadas                        | -480–-451                       | 30         | 0.005049  | 0.151468    | 5,048.93     | 0.00        |
| 106  | a     | 전국 시대 · (Warring States China)                 | 등 · Teng                                       | -480–-451                       | 30         | 0.004392  | 0.131752    | 4,391.72     | 0.00        |
| 107  | a     | 십팔국 · (Eighteen Kingdoms)                       | 하남국 · Kingdom of Henan                       | -206–-204                       | 3          | 0.040837  | 0.122512    | 40,837.32    | 0.00        |
| 108  | a     | 전국 시대 · (Warring States China)                 | 채나라 · Cai                                    | -480–-451                       | 30         | 0.003861  | 0.115826    | 3,860.86     | 0.00        |
| 109  | a     | 십팔국 · (Eighteen Kingdoms)                       | 상산국 · Changshan                              | -206–-204                       | 3          | 0.034780  | 0.104339    | 34,779.72    | 0.00        |
| 110  | a     | 십팔국 · (Eighteen Kingdoms)                       | 진나라 · Qin Dynasty                            | -206–-204                       | 3          | 0.026302  | 0.078905    | 26,301.72    | 0.00        |
| 111  | c     | 진(晉) · Jin                                       | 정나라 · Zheng                                  | -750–-405                       | 346        | 0.000221  | 0.076461    | 225.23       | 0.00        |
| 112  | c     | 노나라 · Lu                                        | 송(춘추 전국) · Song                            | -750–-481                       | 270        | 0.000238  | 0.064386    | 238.47       | 0.00        |
| 113  | c     | 채나라 · Cai                                       | 정나라 · Zheng                                  | -750–-451                       | 300        | 0.000186  | 0.055833    | 186.11       | 0.00        |
| 114  | c     | 동주 · Eastern Zhou                                | 진(晉) · Jin                                    | -750–-451                       | 300        | 0.000182  | 0.054518    | 181.73       | 0.00        |
| 115  | a     | 십팔국 · (Eighteen Kingdoms)                       | Sai · Sai                                       | -206–-204                       | 3          | 0.015548  | 0.046643    | 15,547.58    | 0.00        |
| 116  | a     | 십팔국 · (Eighteen Kingdoms)                       | Yin · Yin                                       | -206–-204                       | 3          | 0.014392  | 0.043175    | 14,391.69    | 0.00        |
| 117  | c     | 채나라 · Cai                                       | 진 (춘추, 陳) · Chen                            | -750–-481                       | 270        | 0.000139  | 0.037495    | 138.87       | 0.00        |
| 118  | c     | 채나라 · Cai                                       | 동주 · Eastern Zhou                             | -750–-451                       | 300        | 0.000120  | 0.036127    | 120.42       | 0.00        |
| 119  | c     | 영국 동인도 회사 · British East India Company      | 벵골 수바 · Nawabs of Bengal                    | 1757–1761                       | 5          | 0.003423  | 0.017113    | 3,422.69     | 0.00        |
| 120  | c     | 송(춘추 전국) · Song                               | 위(衛) · Wey                                    | -404–-285                       | 120        | 0.000131  | 0.015717    | 144.38       | 0.00        |
| 121  | c     | 등 · Teng                                          | Xu · Xu                                         | -750–-451                       | 300        | 0.000051  | 0.015286    | 50.95        | 0.00        |
| 122  | c     | 한타와디 왕국 · Hanthawaddy Kingdom                | Prome Kingdom · Prome Kingdom                   | 1487–1539                       | 53         | 0.000254  | 0.013476    | 254.27       | 0.00        |
| 123  | c     | 위(衛) · Wey                                       | 조 (전국) · Zhao                                | -404–-367, -350–-248            | 141        | 0.000093  | 0.013108    | 122.22       | 0.00        |
| 124  | c     | 노나라 · Lu                                        | Xu · Xu                                         | -404–-285                       | 120        | 0.000100  | 0.011952    | 99.60        | 0.00        |
| 125  | c     | 한(韓) · Han                                       | 정나라 · Zheng                                  | -404–-367                       | 38         | 0.000267  | 0.010127    | 266.50       | 0.00        |
| 126  | c     | 동주 · Eastern Zhou                                | 조 (전국) · Zhao                                | -350–-257                       | 94         | 0.000097  | 0.009151    | 97.36        | 0.00        |
| 127  | a     | 십팔국 · (Eighteen Kingdoms)                       | 십팔국 · Eighteen Kingdoms                      | -208–-207                       | 2          | 0.004280  | 0.008560    | 4,280.00     | 0.00        |
| 128  | b     | 대영제국 · (British Empire)                        | Danish India · Danish India                     | 1762–1768, 1778–1802            | 32         | 0.000210  | 0.006705    | 219.95       | 0.00        |
| 129  | c     | 영국 동인도 회사 · British East India Company      | Danish India · Danish India                     | 1762–1768, 1778–1802            | 32         | 0.000210  | 0.006705    | 219.95       | 0.00        |
| 130  | c     | 무로마치 막부 · Ashikaga Shogunate                 | 일본(센고쿠 시대) · Warring States Japan        | 1468–1563                       | 96         | 0.000067  | 0.006414    | 122.93       | 0.00        |
| 131  | c     | 고르카 왕국 · Gorkha Kingdom                       | 카트만두 · Kathmandu                            | 1744–1761                       | 18         | 0.000355  | 0.006390    | 632.19       | 0.00        |
| 132  | c     | Phayao Kingdom · Phayao Kingdom                    | 수코타이 왕조 · Sukhothai Kingdom               | 1294–1343                       | 50         | 0.000089  | 0.004472    | 89.45        | 0.00        |
| 133  | c     | 노나라 · Lu                                        | 제나라 · Qi                                     | -284–-248                       | 37         | 0.000102  | 0.003784    | 102.28       | 0.00        |
| 134  | c     | 동주 · Eastern Zhou                                | 한(韓) · Han                                    | -366–-351                       | 16         | 0.000158  | 0.002521    | 157.56       | 0.00        |
| 135  | c     | 추잔 · Chüzan                                      | 호쿠잔 · Hokuzan                                | 1314–1401                       | 88         | 0.000028  | 0.002460    | 27.95        | 0.00        |
| 136  | c     | 제나라 · Qi                                        | 위(衛) · Wey                                    | -404–-367                       | 38         | 0.000061  | 0.002335    | 61.44        | 0.00        |
| 137  | c     | 무굴 제국 · Mughal Empire                          | 시크교도 · Sikhs                                | 1713–1717                       | 5          | 0.000366  | 0.001832    | 366.36       | 0.00        |
| 138  | c     | 두라니 왕조 · Durrani Empire                       | 시크 연맹 · Sikh Confederacy                    | 1800–1806                       | 7          | 0.000133  | 0.000929    | 157.15       | 0.00        |
| 139  | c     | 이탈리아 왕국 · Kingdom of Italy                   | 중화민국 대륙 시기 · Republic of China          | 1946                            | 1          | 0.000342  | 0.000342    | 341.56       | 0.00        |
| 140  | c     | 한나라 · Han Dynasty                               | 오손 · Wusun                                    | 6–13                            | 8          | 0.000040  | 0.000318    | 39.80        | 0.00        |
| 141  | c     | 영국 동인도 회사 · British East India Company      | 무굴 제국 · Mughal Empire                       | 1853–1856                       | 4          | 0.000071  | 0.000286    | 71.50        | 0.00        |
| 142  | c     | 일본 제국 · Empire of Japan                        | 이탈리아 왕국 · Kingdom of Italy                | 1944                            | 1          | 0.000269  | 0.000269    | 268.58       | 0.00        |
| 143  | c     | 십팔국 · Eighteen Kingdoms                         | 서위(초한전쟁) · Wei                            | -208–-207                       | 2          | 0.000109  | 0.000219    | 109.30       | 0.00        |
| 144  | c     | 시크 연맹 · Sikh Confederacy                       | 시크 왕국 · Sikh Empire                         | 1803–1806                       | 4          | 0.000040  | 0.000162    | 40.50        | 0.00        |
| 145  | c     | 벨기에 · Kingdom of Belgium                        | 중국국민당 지배 지역 · Kuomintang               | 1917–1918                       | 2          | 0.000024  | 0.000048    | 24.08        | 0.00        |
| 146  | c     | 벨기에 · Kingdom of Belgium                        | 러시아 제국 · Russian Empire                    | 1915–1916                       | 2          | 0.000024  | 0.000048    | 23.79        | 0.00        |
| 147  | c     | 아유타야 왕조 · Ayutthaya Kingdom                  | 수코타이 왕조 · Sukhothai Kingdom               | 1453–1458                       | 6          | 0.000005  | 0.000028    | 4.63         | 0.00        |
| 148  | c     | 한나라 · Han Dynasty                               | 신나라 · Xin Dynasty                            | 6–13                            | 8          | 0.000003  | 0.000025    | 3.17         | 0.00        |
| 149  | c     | 한나라 · Han Dynasty                               | 흉노 · Xiongnu                                  | 6–13                            | 8          | 0.000003  | 0.000024    | 3.04         | 0.00        |
| 150  | c     | 독일 제국 · German Empire                          | 벨기에 · Kingdom of Belgium                     | 1915–1916                       | 2          | 0.000007  | 0.000014    | 6.76         | 0.00        |
| 151  | c     | 벨기에 · Kingdom of Belgium                        | 중화민국 대륙 시기 · Republic of China          | 1915                            | 1          | 0.000010  | 0.000010    | 9.54         | 0.00        |
| 152  | c     | 중화제국 · Empire of China                         | 벨기에 · Kingdom of Belgium                     | 1916                            | 1          | 0.000010  | 0.000010    | 9.54         | 0.00        |

## Coverage of every composite

Full means under 0.01 km² residual, none means under 0.01 km² covered. Partial includes tiny gaps. Counts are production intervals per composite. Exclusive is the area that loses its only fill if this one group is hidden, after accounting for **all** other rows. Simultaneous removal of nested groups can lose additional area. [coverage.csv](coverage.csv) lists every interval, member set, denominator and residual for all views.

| Composite                                                | Years                           | Rows | Full | Partial | None | ≥99% | Min %    | Max residual km² | Max exclusive km² |
| -------------------------------------------------------- | ------------------------------- | ---- | ---- | ------- | ---- | ---- | -------- | ---------------- | ----------------- |
| 앵글로색슨 잉글랜드 · (Anglo-Saxon England)              | 441–935                         | 54   | 15   | 84      | 0    | 65   | 97.9155  | 1,884.38         | 1,786.96          |
| 바레인 · (Bahrain)                                       | 1783–1799, 1803–1972            | 9    | 87   | 7       | 0    | 94   | 99.9072  | 68.54            | 68.54             |
| 바타비아 공화국 · (Batavian Republic)                    | 1796–1810                       | 9    | 5    | 4       | 0    | 9    | 99.9795  | 57.89            | 57.89             |
| 부르봉 왕정복고 · (Bourbon Kingdom of France)            | 1815–1848                       | 9    | 7    | 6       | 0    | 13   | 99.9364  | 401.23           | 401.23            |
| 대영제국 · (British Empire)                              | 1706–1999                       | 118  | 1    | 125     | 0    | 126  | 99.6892  | 10,234.02        | 10,195.38         |
| 브리튼족 · (Brythonic Kingdoms)                          | 439–1284                        | 63   | 32   | 115     | 0    | 35   | 95.3928  | 2,283.66         | 2,283.66          |
| 서프랑크 왕국, 프랑크 왕국 · (Carolingian Empire)        | 718–989                         | 44   | 35   | 18      | 0    | 53   | 99.8924  | 1,146.23         | 1,146.23          |
| 진랍 · (Chenla)                                          | 555–717                         | 4    | 31   | 0       | 0    | 31   | 100.0000 | 0.00             | 0.00              |
| 영연방 · (Commonwealth of Nations)                       | 2000–2024                       | 1    | 4    | 0       | 0    | 4    | 100.0000 | 0.00             | 0.00              |
| 델리 술탄 왕조 · (Delhi Sultanate)                       | 1210–1528                       | 27   | 50   | 0       | 0    | 50   | 100.0000 | 0.00             | 0.00              |
| 폴란드의 여러 공국 · (Duchies of Poland)                 | 1139–1304                       | 21   | 0    | 21      | 0    | 19   | 98.8589  | 2,006.13         | 1,797.24          |
| 네덜란드 공화국 · (Dutch Republic)                       | 1582–1795                       | 49   | 3    | 53      | 0    | 37   | 97.3216  | 5,185.31         | 5,153.13          |
| 십팔국 · (Eighteen Kingdoms)                             | -208–-203                       | 3    | 0    | 3       | 0    | 3    | 99.8730  | 2,083.13         | 2,083.13          |
| 프랑스 제1제국 · (First French Empire)                   | 1805–1814                       | 7    | 3    | 4       | 0    | 7    | 99.9363  | 559.69           | 545.84            |
| 오대 십국 시대 · (Five Dynasties and Ten Kingdoms)       | 911–979                         | 8    | 0    | 9       | 0    | 9    | 99.9343  | 1,860.01         | 1,860.01          |
| 프랑스 통령정부 · (French Consulate)                     | 1800–1804                       | 2    | 1    | 1       | 0    | 2    | 99.9870  | 86.70            | 86.70             |
| 프랑스 총재정부 · (French Directory)                     | 1796–1799                       | 3    | 1    | 2       | 0    | 3    | 99.9346  | 428.62           | 428.62            |
| 프랑스 제1공화국 · (French First Republic)               | 1791–1795                       | 3    | 3    | 0       | 0    | 3    | 100.0000 | 0.00             | 0.00              |
| 프랑스 제4공화국 · (French Fourth Republic)              | 1945–1957                       | 6    | 0    | 8       | 0    | 8    | 99.9948  | 676.25           | 676.25            |
| 프랑스 제2공화국 · (French Second Republic)              | 1848–1852                       | 2    | 1    | 1       | 0    | 2    | 99.9805  | 168.45           | 168.45            |
| 프랑스 제3공화국 · (French Third Republic)               | 1871–1939                       | 27   | 0    | 32      | 0    | 32   | 99.9545  | 960.01           | 959.27            |
| 오스트리아 대공국, 합스부르크 제국 · (Habsburg Monarchy) | 1459–1805                       | 70   | 82   | 4       | 0    | 86   | 99.7365  | 451.71           | 415.60            |
| 신성 로마 제국 · (Holy Roman Empire)                     | 922–1806                        | 133  | 104  | 57      | 0    | 150  | 98.4150  | 14,605.25        | 13,935.94         |
| 칼마르 동맹 · (Kalmar Union)                             | 1402–1525                       | 13   | 23   | 3       | 0    | 26   | 99.9048  | 1,212.98         | 1,212.98          |
| 보헤미아 왕국 · (Kingdom of Bohemia)                     | 1202–1452, 1459–1528            | 30   | 44   | 6       | 0    | 50   | 99.7820  | 280.99           | 0.00              |
| 잉글랜드 왕국 · (Kingdom of England)                     | 936–1017, 1046–1708             | 86   | 70   | 52      | 0    | 121  | 98.7656  | 2,041.49         | 1,963.61          |
| 프랑스 왕국 · (Kingdom of France)                        | 990–1791                        | 123  | 6    | 136     | 0    | 140  | 98.9331  | 4,973.72         | 4,689.53          |
| 폴란드 왕국 · (Kingdom of Poland)                        | 962–1138, 1305–1449             | 27   | 43   | 1       | 0    | 44   | 99.7096  | 458.06           | 435.28            |
| 프랑크 왕국 · (Kingdom of the Franks)                    | 462–849                         | 50   | 70   | 0       | 0    | 70   | 100.0000 | 0.00             | 0.00              |
| 마케도니아 왕국 · (Macedonian Empire)                    | -675–-292                       | 17   | 23   | 1       | 0    | 24   | 99.9824  | 870.08           | 870.08            |
| 십육대국 · (Mahajanapadas)                               | -600–-351                       | 6    | 4    | 6       | 0    | 10   | 99.2398  | 622.04           | 622.04            |
| 프랑크 왕국 · (Merovingian Empire)                       | 462–717                         | 29   | 43   | 3       | 0    | 46   | 99.9682  | 97.14            | 97.14             |
| 네덜란드 · (Netherlands)                                 | 1811, 1814–1942, 1945–2024      | 44   | 29   | 62      | 0    | 91   | 99.8361  | 858.40           | 858.40            |
| 페니키아 · (Phoenician Empire)                           | -1150–-501                      | 12   | 12   | 3       | 0    | 13   | 98.0972  | 293.85           | 293.85            |
| 야기에우워 왕조 · (Polish-Lithuania Kingdom)             | 1395–1449                       | 7    | 0    | 10      | 0    | 10   | 99.9497  | 518.62           | 518.62            |
| 포르투갈 제국 · (Portuguese Empire)                      | 1502–1910                       | 81   | 5    | 117     | 0    | 121  | 98.8787  | 4,143.01         | 4,141.14          |
| 러시아 · (Russian Federation)                            | 1992–2024                       | 5    | 0    | 6       | 0    | 6    | 99.9968  | 548.83           | 548.83            |
| 프랑스 제2제국 · (Second French Empire)                  | 1853–1870                       | 11   | 1    | 12      | 0    | 13   | 99.9332  | 687.52           | 687.52            |
| 스페인 제국 · (Spanish Empire)                           | 1516–1872, 1877–1931            | 108  | 27   | 108     | 0    | 135  | 99.9174  | 4,323.50         | 4,214.38          |
| 춘추 시대 제후국 · (Spring and Autumn States)            | -750–-481                       | 2    | 0    | 11      | 0    | 11   | 99.6662  | 3,365.65         | 3,365.65          |
| 타이파 · (Taifas of Iberia)                              | 1010–1125, 1147–1176, 1236–1249 | 19   | 3    | 16      | 0    | 17   | 96.3799  | 2,849.57         | 2,795.49          |
| 비시 프랑스 · (Vichy France)                             | 1940–1944                       | 5    | 1    | 4       | 0    | 5    | 99.9947  | 631.14           | 631.14            |
| 전국 시대 · (Warring States China)                       | -480–-219                       | 18   | 0    | 32      | 0    | 32   | 99.7351  | 2,671.78         | 2,671.78          |

Of 1,365 unique group rows, using worst observed coverage for each, 501 are full, 864 partial and zero uncovered, and 1262 always clear 99%.

Across 2,012 default group intervals, 869 are full, 1,143 partial and zero uncovered. Of these, 1,826 reach 99%. The minimum is 95.3928% for Brythonic Kingdoms in 960. A 99% removal rule still loses up to 10,195 km² of exclusive fill (British Empire, 1814). The same source group can span multiple changing sets of member geometries.

## Design choices

| Approach                                                      | Benefit                                                     | Cost or failure mode                                                                                                             |
| ------------------------------------------------------------- | ----------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Outline or hatch all groups, remove caps                      | Simple hierarchy cue                                        | Unique land loses color and click target. Hatching adds noise at globe scale. Transparent caps can still intercept clicks.       |
| Drop at 99% coverage, retain the rest unchanged               | Simple, resolves most composite intervals                   | Large absolute losses above threshold, persistent double fills below it and abrupt transitions at the cutoff.                    |
| Panel only for all groups                                     | Cleanest member view                                        | Every exclusive remainder disappears. Parent lookup must survive removal.                                                        |
| Give members higher altitude or pick the deepest MemberOf hit | Small geometry change                                       | Retains duplicated meshes and strokes. Hover and raycast can disagree. Multiple parents and shared IDs defeat a simple ordering. |
| **Member fills plus residual geometry and panel context**     | Preserves union and hierarchy without duplicate member caps | Needs robust clipping, a stable cache key and a deliberate style for small remnants.                                             |

### Recommended implementation

1. In scripts/build-epochs.ts preserve a stable source-row key and resolve active Components and MemberOf by exact source name before localization. Keep the existing polity ID for colors and spans. Flag mismatches, cycles, multiple parents and missing members. Retain the raw graph for the panel even if the visible parent is empty. Avoid rules based on QID equality. In 1,887 default a intervals both IDs coincide, and 209 a intervals involve two composites.
2. Compute **group minus union of direct child footprints** after simplification, using the original child footprints before subtracting grandchildren. Recurse through nested groups with cycle checks. Keep unlinked groups intact. When members are absent or a cut fails, retain the original footprint with a diagnostic and fail the audit for review. Preserve holes, islands and winding. Use a common precision grid and validate union and empty intersections after the final TopoJSON round trip. Do not infer ownership from a sliver. Use a subdued neutral fill for residuals and no internal stroke along artificial cuts. A selected group can show its original exterior as a noninteractive path. Avoid drawing tiny fragments as independent labels.
3. Precompute at build time for stable member sets. Where mergeYear removes, clips or relabels a member, recompute only affected ancestors using effective footprints after the selected overlay. Require explicit lineage for replacements, especially one-to-many cuts. Cache by epoch, active recipe IDs, whole-part mode and member geometry versions. Include the residual version in src/globe/reuse.ts because a fixed parent row can have changed children. Preserve unchanged feature identity and lazy loading. Benchmark cold and warm slider changes against the project targets of ≤200 ms per switch and ≤300 KB average epoch. No performance claim has been tested here.
4. Pass only visible polygons to globe.setPolities. Equal-altitude base caps at 0.006 compete today. Overlays and shared-exterior features can sit at 0.009. exteriorBorders only suppresses matching same-Wikidata edges. It does not resolve overlapping interiors. Keep confidence dashes and supported segments on their original edges. Retain polityColor(id) for member fills. Use a distinct residual material key so shared IDs cannot recolor the parent on hover. Filter context paths from both pointer handling and the click-release raycaster. Resolve member interiors to the member and substantial residual interiors to the group. Use the same decision for tooltips and panel selection. Keep panel.update aware of hidden parent metadata and changed membership across years. Example copy for a member in 946 is “오대 십국 시대에 속해요.” Prefer category-specific wording over implying political subordination.
5. Review b and c separately. Inspect source versus simplified geometry and shared borders first, then prioritize large disagreements such as the French kingdom and House of Bourbon (c, 1.194 Mkm²·yr), or composite France and Comtat Venaissin (b, 0.596). Do not automatically assign contested land by area, date or draw order. Preserve both sources and offer a multi-hit chooser or sourced theory toggle where warranted. For d, show the active reviewed overlay first for hover and clicks, with access to the retained base claim in the panel. A display-only cut to the underlying base can avoid double rendering if approved, keyed to the selected theory. Keep the evidence and neighboring territory available. Route historical changes through the existing human review process.

### Verification before shipping

- Write Vitest fixtures first for full, partial, empty, nested and ambiguous memberships, repeated QIDs, changing children under a stable parent, boundary-only contacts, multipart islands, holes, invalid inputs and BCE stepping. Verify original and rendered unions, winding, no member/residual interior overlap and no new cross-group regressions. Run the global audit again on decoded output and every merge mode.
- Assert eight member hits and the 1,860 km² residual for 946, then test 947, 960, a 1431 Holy Roman Empire gap, 1814 and same-ID Russian rows. Check panel context changes, hover/click consistency, blank land, selection persistence, suppressed internal borders and unchanged hashed colors.
- Compare both Silla options in 676 and 682, both Goryeo windows and adjacent years, Lelang and Goguryeo options, 1931/1932 relabel transition and 1946. Confirm draft exclusion, URL restoration, dash provenance, cache invalidation and slider timings.

### Decisions for the maintainer

- Should very small residuals open the group panel, or simply use a quiet background color with group context available through member panels? Default to preserving selectable residuals until reviewed.
- Should the group outline appear only on selection? Recommended yes.
- For reviewed d overlaps, should the panel offer both underlying and overlay records? Recommended yes. A historical redraw requires a separate evidence decision.

## Credits, change notice and reproducibility

Ed Chalstrey and James Bennett, [Cliopatria v0.2.2](https://github.com/Seshat-Global-History-Databank/cliopatria/commit/04b4e06bb4cce4f4834a057efbd23d4453619256), [Seshat Global History Databank](https://github.com/Seshat-Global-History-Databank/cliopatria), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), [Zenodo citation](https://zenodo.org/records/24518977), [Bennett et al. 2025](https://doi.org/10.1038/s41597-025-04516-9). Honil simplified, quantized, partitioned and converted the source to TopoJSON. This analysis decoded, joined, merged, repaired for measurement, intersected and aggregated those data. Honil overlay and manual names © [Honil](https://github.com/ChunSam/honil), CC BY 4.0 where applicable. Wikidata labels are CC0. Keep this notice and existing credits with exports.

If implemented, retain the exact linked text in docs/licenses.md and about.html and append “혼일은 구성국과 상위 집단의 영역이 겹치는 곳에서 구성국을 먼저 표시하고, 상위 집단은 남은 영역과 설명 패널에 표시하도록 경계를 가공했습니다.” Carry through existing attribution, license, citation, disclaimer and earlier change notices. This proposed transformation has not been applied.

From the project root run node with export.mjs in this directory. From this directory run PYTHONPATH=lib python3 measure.py followed by PYTHONPATH=lib python3 report.py > REPORT.md. The local lib folder contains dependencies. The report narrative is specific to this snapshot. Audit indices are zero-based. CSV views are base, prod and alternative theory IDs. CM means both link directions. The same row may occur in many intervals.

| File                         | Contents                                                                                         |
| ---------------------------- | ------------------------------------------------------------------------------------------------ |
| [frames.csv](frames.csv)     | Every view interval, including zero hits                                                         |
| [pairs.csv](pairs.csv)       | Every qualifying row pair with names, IDs, dates, source indices, areas, shares, links and score |
| [east.csv](east.csv)         | All East Asia hits, including peninsula measurements                                             |
| [coverage.csv](coverage.csv) | Every group, member list and coverage result by interval                                         |
| [below.csv](below.csv)       | Positive intersections below the cutoff, including numerical slivers                             |

## Appendix · Top 40 individual feature pairs

Numbers prefixed with # are audit indices in rows.json and the CSV files.

| Rank | Class | First                                              | Second                                             | Years     | Pair-years | Mean Mkm² | Mkm²·yr    |
| ---- | ----- | -------------------------------------------------- | -------------------------------------------------- | --------- | ---------- | --------- | ---------- |
| 1    | a     | 러시아 · Russian Federation #12910                 | 러시아 · (Russian Federation) #12916               | 2014–2024 | 11         | 16.942811 | 186.370926 |
| 2    | a     | 러시아 · Russian Federation #12886                 | 러시아 · (Russian Federation) #12892               | 2006–2013 | 8          | 16.921377 | 135.371015 |
| 3    | a     | 포르투갈 제국 · Portuguese Empire #9454            | 포르투갈 제국 · (Portuguese Empire) #9461          | 1778–1791 | 14         | 7.831369  | 109.639160 |
| 4    | a     | 러시아 · Russian Federation #12867                 | 러시아 · (Russian Federation) #12874               | 2000–2005 | 6          | 16.904038 | 101.424229 |
| 5    | a     | 춘추 시대 제후국 · (Spring and Autumn States) #147 | 초 · Chu #169                                      | -700–-501 | 200        | 0.352439  | 70.487830  |
| 6    | a     | 대영제국 · British Colonial Empire #11428          | 대영제국 · (British Empire) #11436                 | 1900–1904 | 5          | 13.681566 | 68.407829  |
| 7    | a     | 러시아 · (Russian Federation) #12839               | 러시아 · Russian Federation #12845                 | 1996–1999 | 4          | 16.921377 | 67.685507  |
| 8    | a     | 러시아 · (Russian Federation) #12826               | 러시아 · Russian Federation #12836                 | 1992–1995 | 4          | 16.904137 | 67.616548  |
| 9    | a     | 대영제국 · British Colonial Empire #11318          | 대영제국 · (British Empire) #11329                 | 1890–1894 | 5          | 12.286178 | 61.430891  |
| 10   | a     | 스페인 제국 · Spanish Empire #9287                 | 스페인 제국 · (Spanish Empire) #9298               | 1763–1768 | 6          | 9.552078  | 57.312469  |
| 11   | a     | 스페인 제국 · (Spanish Empire) #9509               | 스페인 제국 · Spanish Empire #9516                 | 1783–1787 | 5          | 11.194288 | 55.971441  |
| 12   | a     | 대영제국 · (British Empire) #11268                 | 대영제국 · British Colonial Empire #11285          | 1885–1889 | 5          | 10.049202 | 50.246009  |
| 13   | a     | 스페인 제국 · Spanish Empire #8321                 | 스페인 제국 · (Spanish Empire) #8355               | 1662–1669 | 8          | 6.223886  | 49.791090  |
| 14   | a     | 스페인 제국 · Spanish Empire #8930                 | 스페인 제국 · (Spanish Empire) #8949               | 1727–1733 | 7          | 7.046897  | 49.328282  |
| 15   | a     | 대영제국 · British Colonial Empire #11213          | 대영제국 · (British Empire) #11218                 | 1880–1884 | 5          | 9.784628  | 48.923141  |
| 16   | a     | 스페인 제국 · Spanish Empire #9181                 | 스페인 제국 · (Spanish Empire) #9199               | 1757–1761 | 5          | 9.711671  | 48.558353  |
| 17   | a     | 스페인 제국 · (Spanish Empire) #9159               | 스페인 제국 · Spanish Empire #9172                 | 1752–1756 | 5          | 9.354955  | 46.774776  |
| 18   | a     | 델리 술탄 왕조 · (Delhi Sultanate) #5323           | 노예 왕조 · Mamluk Dynasty #5341                   | 1260–1293 | 34         | 1.344892  | 45.726313  |
| 19   | a     | 스페인 제국 · (Spanish Empire) #7889               | 스페인 제국 · Spanish Empire #7907                 | 1612–1618 | 7          | 6.528630  | 45.700407  |
| 20   | a     | 스페인 제국 · Spanish Empire #7828                 | 스페인 제국 · (Spanish Empire) #7846               | 1602–1608 | 7          | 6.375869  | 44.631086  |
| 21   | a     | 프랑스 제3공화국 · (French Third Republic) #11962  | 프랑스령 아프리카 · French Africa #11973           | 1932–1935 | 4          | 11.094890 | 44.379561  |
| 22   | a     | 시슈나가 왕조 · Magadha - Shaishunaga Dynasty #338 | 십육대국 · (Mahajanapadas) #346                    | -404–-351 | 54         | 0.795584  | 42.961554  |
| 23   | a     | 스페인 제국 · Spanish Empire #7725                 | 스페인 제국 · (Spanish Empire) #7736               | 1588–1594 | 7          | 6.075851  | 42.530960  |
| 24   | a     | 스페인 제국 · Spanish Empire #10258                | 스페인 제국 · (Spanish Empire) #10280              | 1815–1819 | 5          | 8.499569  | 42.497845  |
| 25   | a     | 스페인 제국 · Spanish Empire #8896                 | 스페인 제국 · (Spanish Empire) #8916               | 1721–1726 | 6          | 7.038328  | 42.229966  |
| 26   | a     | 포르투갈 제국 · Portuguese Empire #9275            | 포르투갈 제국 · (Portuguese Empire) #9282          | 1763–1768 | 6          | 6.507770  | 39.046619  |
| 27   | a     | 포르투갈 제국 · Portuguese Empire #10238           | 포르투갈 제국 · (Portuguese Empire) #10246         | 1815–1819 | 5          | 7.787689  | 38.938446  |
| 28   | a     | 춘추 시대 제후국 · (Spring and Autumn States) #147 | 오(춘추) · Wu #162                                 | -750–-551 | 200        | 0.193695  | 38.739045  |
| 29   | a     | 아프리카 분할 · British Africa #11426              | 대영제국 · (British Empire) #11436                 | 1900–1904 | 5          | 7.607387  | 38.036934  |
| 30   | a     | 스페인 제국 · (Spanish Empire) #8486               | 스페인 제국 · Spanish Empire #8497                 | 1677–1682 | 6          | 6.264257  | 37.585539  |
| 31   | a     | 대영제국 · (British Empire) #11336                 | 대영제국 · British Colonial Empire #11352          | 1895–1897 | 3          | 12.478635 | 37.435905  |
| 32   | a     | 마케도니아 왕국 · (Macedonian Empire) #476         | 마케도니아 왕국 · Macedonian Empire #477           | -315–-308 | 8          | 4.654313  | 37.234500  |
| 33   | a     | 스페인 제국 · Spanish Empire #8189                 | 스페인 제국 · (Spanish Empire) #8294               | 1653–1658 | 6          | 6.144677  | 36.868062  |
| 34   | a     | 스페인 제국 · Spanish Empire #8804                 | 스페인 제국 · (Spanish Empire) #8834               | 1713–1717 | 5          | 7.016205  | 35.081026  |
| 35   | a     | 프랑스령 아프리카 · French Africa #12264           | 프랑스 제4공화국 · (French Fourth Republic) #12316 | 1947–1949 | 3          | 11.669870 | 35.009610  |
| 36   | a     | 프랑스령 아프리카 · French Africa #12264           | 프랑스 제4공화국 · (French Fourth Republic) #12399 | 1950–1952 | 3          | 11.669870 | 35.009610  |
| 37   | a     | 대영제국 · British Colonial Empire #11167          | 대영제국 · (British Empire) #11179                 | 1873–1876 | 4          | 8.676008  | 34.704034  |
| 38   | a     | 진랍 · (Chenla) #2215                              | 진랍 · Chenla #2224                                | 638–717   | 80         | 0.427798  | 34.223831  |
| 39   | a     | 스페인 제국 · Spanish Empire #7683                 | 스페인 제국 · (Spanish Empire) #7704               | 1582–1587 | 6          | 5.690405  | 34.142429  |
| 40   | a     | 스페인 제국 · (Spanish Empire) #7570               | 스페인 제국 · Spanish Empire #7583                 | 1564–1571 | 8          | 4.226366  | 33.810927  |
