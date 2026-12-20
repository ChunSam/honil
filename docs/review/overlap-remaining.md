> Historical report for the former 65% geometry. The [full-resolution audit](full-borders.md) supersedes these counts and cuts. The CSV below is archived.

**Approved by the human reviewer on 2026-12-15 (the 32 display cuts). The dependency, contested and source-error candidates stay as drawn.**

## Remaining overlaps after group subtraction and overlay priority

**32 of 2,036 qualifying default row pairs removed.** The cuts remove 35,347.55 km²·yr of duplication. The largest unresolved East Asia case is the Anti-Kuomintang Coalition against the Republic of China. The largest worldwide is Bourbon against France. Neither has a display cut.

[Every pair and decision](overlap-remaining.csv) · [Original survey](overlap-survey.md) · [Overlay review](overlap-overlays.md). The CSV groups identical version pairs by view, preserving qualifying periods, numbers of slices, zero-based source rows, Wikidata IDs, before areas and disposition. Filter to `kept` for after. The names are verbatim Cliopatria identifiers. Keep the attribution below with the CSV.

### Counting

Decoded all 506 epochs, merged reviewed production overlays and split at every recipe, whole-part and theory transition. The 522 default intervals cover 5,024 selectable years. The three alternative choices below cover 1, 4 and 8 additional intervals respectively. Do not add them to the default. The counts in the causes section refer to the default. Arrows show before → after. A single number means unchanged. Each slice counts one qualifying pair in one interval.

**b** includes any residual grouping without a direct membership link to the other fill. **c** has two ordinary base fills. Both Components and MemberOf were checked by exact name in both directions, along with simultaneous subject and nominal-subject RELATION names. No qualifying direct link survived. Group areas use the displayed remainders, including for the denominator. This changes b substantially compared with the old survey. Very small remnants can pass the percentage test. A full composite and its remaining fragments answer different questions.

Intersect decoded polygons in longitude and latitude with polygon-clipping. Densify to 0.05° and use EPSG:6933. Include area **over 5,000 km² or over 1% of the smaller displayed fill** before rounding. East Asia requires a positive intersection inside 73–150°E, 17–56°N. The table uses the full area of each matching pair. The CSV also gives the clipped area. Multiply km² by inclusive selectable years, excluding zero. These are pairwise scores, so multiple pairs may count the same land. A row pair distinguishes geometry versions. Name totals group unordered original names. The same names can occur in several causes in different periods.

| Scope               | Class |     Names |   Row pairs |      Slices |    Pair-years |                  km²·yr |
| ------------------- | ----- | --------: | ----------: | ----------: | ------------: | ----------------------: |
| Default             | b     |        96 |         495 |         593 |          3091 |               246093.11 |
| Default             | c     | 407 → 404 | 1541 → 1509 | 2901 → 2789 | 16422 → 15584 | 9122690.26 → 9087342.71 |
| Default             | all   | 503 → 500 | 2036 → 2004 | 3494 → 3382 | 19513 → 18675 | 9368783.37 → 9333435.82 |
| East                | b     |         6 |          62 |          74 |           181 |                  2498.8 |
| East                | c     |   39 → 38 |     87 → 85 |   264 → 252 |   3096 → 2796 |  1151627.9 → 1136341.95 |
| East                | all   |   45 → 44 |   149 → 147 |   338 → 326 |   3277 → 2977 |  1154126.7 → 1138840.75 |
| nangnang-liaodong   | b     |         0 |           0 |           0 |             0 |                       0 |
| nangnang-liaodong   | c     |         0 |           0 |           0 |             0 |                       0 |
| nangnang-liaodong   | all   |         0 |           0 |           0 |             0 |                       0 |
| goguryeo-south-han  | b     |         1 |           1 |           2 |            11 |                  122.39 |
| goguryeo-south-han  | c     |         0 |           0 |           0 |             0 |                       0 |
| goguryeo-south-han  | all   |         1 |           1 |           2 |            11 |                  122.39 |
| silla-north-yeseong | b     |         3 |          12 |          18 |           134 |                 10784.7 |
| silla-north-yeseong | c     |     6 → 5 |     11 → 10 |     30 → 22 |     213 → 154 |     12315.98 → 10420.15 |
| silla-north-yeseong | all   |     9 → 8 |     23 → 22 |     48 → 40 |     347 → 288 |     23100.68 → 21204.86 |
| Causes              | i     | 483 → 480 | 1872 → 1840 | 3309 → 3197 | 18412 → 17574 | 2392141.62 → 2356794.07 |
| Causes              | ii    |         2 |           4 |           4 |            21 |               314784.03 |
| Causes              | iii   |         9 |           9 |          10 |            25 |              1362403.51 |
| Causes              | iv    |        18 |         151 |         171 |          1055 |              5299454.21 |

### Display decision and proof

- **i · Geometry.** Compare each hit with the intersection of the two unsimplified Cliopatria rows, subtracting the union of original direct members for a composite. This is a source diagnostic, without Honil recipes. `rawKm2` measures that original intersection. `commonKm2` measures how much of it survives **at the displayed hit**. Below 1 m² common area, classify the displayed duplication as a processing artefact. This includes displaced or collapsed tiny enclaves as well as narrow strips. For example the Danish–Company overlap in 1830–35 occurs away from the raw overlap. The three Kuwait pairs below are separately reviewed shared-border artefacts already in the source.
- **Sliver test.** Use effective width 2A/P in km, with WGS84 perimeter of polygon boundaries including holes and excluding isolated lines. A long thin rectangle approaches its short dimension. Width alone can hide a broad component. Restrict display cuts to qualifying ordinary pairs under 300 km², under 5% of the smaller fill and under 4 km effective width. Require valid input and output, **zero** interior overlap in the original rows and the **entire** displayed intersection inside one original polygon. The other simplified row crossed that boundary. Require no third fill over the cut. For example Jin–Zheng crosses both source sides and stays untouched.
- [Pinned pairs](../../src/data/slivers.json) are ordered by trimmed row then retained row. These are offline gates on this pin, never a general runtime area heuristic. Reverify or remove the list on source or simplification changes. After the usual merge, subtract the unchanged retained fill only if both original rows still render unsplit. Original geometries, membership, labels and history remain intact. The changed feature ID invalidates old meshes. The largest cuts measured 96.961 km², 2.220% and 3.996 km respectively, rounded up.
- **Proof.** For every affected A and retained B, verify C = A minus B, C ∩ B empty and (C ∪ B) XOR (A ∪ B) empty. The largest sum of those three errors was below 5 × 10⁻¹¹ km² using 12,500 km² per square degree as a conservative bound. All 120 changed pair intervals (112 default and eight Yeseong) passed. No other base fill covered a removed piece above 1 m², including subthreshold contacts. All other geometries compared equal. This bounds loss and gain for the entire union. Every retained qualifying overlap kept its area within 1 m² and no pair appeared. The separate group audit checked 1,041 frames including unmerged base checks and bounded overlay versus base overlap below 1 m². This proof concerns vector footprints. See the browser check below for rendered views.
- **ii · Dependency candidates.** For an explicit, dated, directed relationship allow the dependent to keep the shared fill, subtract it from the overlord and name both in the panel. Suggested student copy, only with that evidence, is “이 시기에 ○○은 △△의 지배를 받았어요. 두 영역이 겹치는 곳은 ○○으로 표시했어요.” None passed. Shared parents, equal QIDs and being inside a larger fill do not establish direction. No panel change shipped.
- **iii · Contested or shared land** goes to a sourced theory or occupation review. **iv · Apparent source error** goes to date, identity or overlay review. These are working diagnoses of the source versions. Where records establish a conflict but leave the exact boundary, year or responsible row uncertain, keep both and flag that limitation. No sovereignty decision follows from a rank.

### Browser check (2026-12-15)

- The five largest changed regions (1085, 1066, 1807, 750 BCE, 1279) were compared in Chrome before and after the cut. Each loses the crossing sliver. No blank land appeared.
- Year steps across an epoch boundary, production builds, Chrome on an Apple M1 Pro, 1280×800, 144 steps over 18 periods per build, neighbors preloaded. Time from the click to the end of the last frame longer than 34 ms. Before Phase 8: median 58–59 ms, maximum 141 ms. Now: median 47–51 ms, maximum 159 ms. No step exceeded the 200 ms target. Slower devices were not measured.

## East Asia

| Rank | Class | Source pair                                   | Years                | Cause |    km²·yr |
| ---: | ----- | --------------------------------------------- | -------------------- | ----- | --------: |
|    1 | c     | Anti-Kuomintang Coalition × Republic of China | 1930–1931            | iii   | 681234.88 |
|    2 | c     | Jin × Zheng                                   | -750–-405            | i     |   76461.1 |
|    3 | c     | Lu × Song                                     | -750–-481            | i     |  64385.81 |
|    4 | c     | Cai × Zheng                                   | -750–-451            | i     |  55832.53 |
|    5 | c     | Eastern Zhou × Jin                            | -750–-451            | i     |   54518.3 |
|    6 | c     | Cai × Chen                                    | -750–-481            | i     |  37494.84 |
|    7 | c     | Cai × Eastern Zhou                            | -750–-451            | i     |  36126.87 |
|    8 | c     | British East India Company × Nawabs of Bengal | 1757–1761            | ii    |  17113.46 |
|    9 | c     | Song × Wey                                    | -404–-285            | i     |  15716.97 |
|   10 | c     | Hanthawaddy Kingdom × Prome Kingdom           | 1487–1539            | i     |  13476.23 |
|   11 | c     | Wey × Zhao                                    | -404–-367, -350–-248 | i     |  13107.61 |
|   12 | c     | Lu × Xu                                       | -404–-285            | i     |  11951.94 |
|   13 | c     | Han × Zheng                                   | -404–-367            | i     |  10127.08 |
|   14 | c     | Eastern Zhou × Zhao                           | -350–-257            | i     |   9151.41 |
|   15 | c     | British East India Company × Danish India     | 1762–1768, 1778–1802 | i/iv  |   6704.55 |
|   16 | c     | Ashikaga Shogunate × Warring States Japan     | 1468–1563            | i     |   6414.15 |
|   17 | c     | Gorkha Kingdom × Kathmandu                    | 1744–1761            | i/iv  |   6390.17 |
|   18 | c     | Phayao Kingdom × Sukhothai Kingdom            | 1294–1343            | i     |   4472.39 |
|   19 | c     | Lu × Qi                                       | -284–-248            | i     |   3784.21 |
|   20 | c     | Eastern Zhou × Han                            | -366–-351            | i     |   2520.93 |
|   21 | c     | Chüzan × Hokuzan                              | 1314–1401            | i     |    2459.8 |
|   22 | c     | Qi × Wey                                      | -404–-367            | i     |   2334.71 |
|   23 | c     | Mughal Empire × Sikhs                         | 1713–1717            | i     |   1831.78 |
|   24 | b     | (British Empire) × Nawabs of Bengal           | 1757–1761            | i     |   1093.15 |
|   25 | c     | Durrani Empire × Sikh Confederacy             | 1800–1806            | i     |    929.26 |
|   26 | b     | (Portuguese Empire) × Qing Dynasty            | 1721–1726, 1752–1910 | i     |    540.59 |
|   27 | b     | (Kingdom of England) × Mughal Empire          | 1700–1705            | i     |     467.3 |
|   28 | c     | Kingdom of Italy × Republic of China          | 1946                 | i     |    341.56 |
|   29 | c     | Han Dynasty × Wusun                           | 6–13                 | i     |    318.41 |
|   30 | c     | British East India Company × Mughal Empire    | 1853–1856            | i     |     286.0 |
|   31 | c     | Empire of Japan × Kingdom of Italy            | 1944                 | i     |    268.58 |
|   32 | c     | Eighteen Kingdoms × Wei                       | -208–-207            | i     |     218.6 |
|   33 | c     | Sikh Confederacy × Sikh Empire                | 1803–1806            | i     |    161.99 |
|   34 | b     | (British Empire) × Kashmir and Jammu          | 1848                 | i     |    158.78 |
|   35 | b     | (British Empire) × Kuomintang                 | 1928–1929            | i     |    119.49 |
|   36 | b     | (British Empire) × Republic of China          | 1930–1931            | i     |    119.49 |
|   37 | c     | Kingdom of Belgium × Kuomintang               | 1917–1918            | i     |     48.16 |
|   38 | c     | Kingdom of Belgium × Russian Empire           | 1915–1916            | i     |     47.58 |
|   39 | c     | Ayutthaya Kingdom × Sukhothai Kingdom         | 1453–1458            | i     |     27.77 |
|   40 | c     | Han Dynasty × Xin Dynasty                     | 6–13                 | i     |     25.38 |
|   41 | c     | Han Dynasty × Xiongnu                         | 6–13                 | i     |     24.35 |
|   42 | c     | German Empire × Kingdom of Belgium            | 1915–1916            | i     |     13.52 |
|   43 | c     | Kingdom of Belgium × Republic of China        | 1915                 | i     |      9.54 |
|   44 | c     | Empire of China × Kingdom of Belgium          | 1916                 | i     |      9.54 |

## Worldwide top 40

| Rank | Class | Source pair                                                 | Years                                                            | Cause |     km²·yr |
| ---: | ----- | ----------------------------------------------------------- | ---------------------------------------------------------------- | ----- | ---------: |
|    1 | c     | House of Bourbon × Kingdom of France                        | 1540–1563                                                        | iv    | 1193900.97 |
|    2 | c     | Holy Roman Empire Minor States × House of Luxembourg        | 1272–1414                                                        | i/iv  |  923941.15 |
|    3 | c     | Anti-Kuomintang Coalition × Republic of China               | 1930–1931                                                        | iii   |  681234.88 |
|    4 | c     | Burgundian Kingdom × Western Roman Empire                   | 414–438, 443–450                                                 | i/iii |   639663.7 |
|    5 | c     | Holy Roman Empire Minor States × Swiss Confederation        | 1294–1394, 1440–1481                                             | i/iv  |  639291.63 |
|    6 | c     | Comtat Venaissin × Kingdom of France                        | 1352–1790                                                        | i/iv  |  589326.69 |
|    7 | c     | Duchy of Lorraine × Kingdom of France                       | 1552–1635, 1648–1672, 1700–1701, 1713–1733, 1748–1756, 1763–1768 | i/iv  |  558375.85 |
|    8 | c     | Electorate of Trier × Holy Roman Empire Minor States        | 1333–1430                                                        | iv    |  510201.51 |
|    9 | c     | Holy Roman Empire Minor States × House of Habsburg          | 1294–1394                                                        | iv    |  436720.34 |
|   10 | c     | County of Foix × Kingdom of France                          | 1540–1555                                                        | ii    |  297670.56 |
|   11 | c     | Duchy of Bavaria × Holy Roman Empire Minor States           | 1294–1325, 1422–1428                                             | iv    |  236281.27 |
|   12 | c     | County of Brabant × Holy Roman Empire Minor States          | 1294–1414, 1422–1428                                             | iv    |   125410.9 |
|   13 | c     | County of Nevers × Kingdom of Arles                         | 1034–1271, 1285–1325                                             | i     |   89262.77 |
|   14 | c     | Electorate of Saxony × Holy Roman Empire Minor States       | 1547–1631, 1636–1644, 1648–1699, 1791–1793                       | i     |   86966.51 |
|   15 | c     | Electorate of Hanover × Holy Roman Empire Minor States      | 1709–1740                                                        | iv    |   82025.21 |
|   16 | c     | Jin × Zheng                                                 | -750–-405                                                        | i     |    76461.1 |
|   17 | c     | Lu × Song                                                   | -750–-481                                                        | i     |   64385.81 |
|   18 | c     | Cai × Zheng                                                 | -750–-451                                                        | i     |   55832.53 |
|   19 | c     | Eastern Zhou × Jin                                          | -750–-451                                                        | i     |    54518.3 |
|   20 | c     | Kingdom of Adiabene × Kingdom of Osroene                    | -63–-1, 1–113, 127–160, 165–214                                  | i     |   51847.47 |
|   21 | c     | Holy Roman Empire Minor States × Margraviate of Brandenburg | 1326–1332                                                        | iv    |   37741.16 |
|   22 | c     | Cai × Chen                                                  | -750–-481                                                        | i     |   37494.84 |
|   23 | c     | Comtat Venaissin × Principality of Orange                   | 1272–1571                                                        | i     |   36798.32 |
|   24 | c     | Grand Principality of Moscow × Principality of Tver         | 1463–1486                                                        | i/iv  |   36756.96 |
|   25 | c     | Cai × Eastern Zhou                                          | -750–-451                                                        | i     |   36126.87 |
|   26 | c     | Electorate of Saxony × Habsburg Monarchy                    | 1556–1618, 1622–1631                                             | i     |    35993.7 |
|   27 | c     | Duchy of Anhalt × German Confederation                      | 1815–1867                                                        | i     |   35045.16 |
|   28 | c     | County of Armagnac × Kingdom of England                     | 1210–1362                                                        | i     |    33146.7 |
|   29 | c     | Duchy of Styria × Patriarchate of Aquileia                  | 1272–1449                                                        | i     |   31324.76 |
|   30 | c     | Brandenburg-Prussia × Holy Roman Empire Minor States        | 1619–1647                                                        | i     |   30435.71 |
|   31 | c     | Holy Roman Empire Minor States × Republic of Venice         | 1279–1384                                                        | i     |   30347.29 |
|   32 | c     | Duchy of Lorraine × Holy Roman Empire Minor States          | 1431–1439, 1487–1631                                             | i     |   27957.65 |
|   33 | c     | County of Foix × Crown of Aragon                            | 1279–1452                                                        | i     |   27253.27 |
|   34 | c     | County of Pallars Sobirà × County of Toulouse               | 1040–1201                                                        | i     |   26457.49 |
|   35 | c     | County of Vexin × Duchy of Normandy                         | 990–1071                                                         | i     |   25702.86 |
|   36 | c     | Kingdom of Sussex × Kingdom of Wessex                       | 534–691, 718–740, 755–771                                        | i     |   25670.38 |
|   37 | c     | Holy Roman Empire × Republic of Venice                      | 962–1205                                                         | i     |   25655.82 |
|   38 | c     | Kingdom of Adiabene × Roman Empire                          | 114–116, 215–259, 287–370                                        | i     |    23854.4 |
|   39 | c     | County of Flanders × Kingdom of Arles                       | 1272–1284, 1326–1384                                             | i     |   23002.03 |
|   40 | c     | Kingdom of Cappadocia × Kingdom of Sophene                  | -188–-111                                                        | i     |    22222.8 |

## Source review queue

| Rank | Class | Source pair                                                 | Years                                      | Cause |     km²·yr |
| ---: | ----- | ----------------------------------------------------------- | ------------------------------------------ | ----- | ---------: |
|    1 | c     | House of Bourbon × Kingdom of France                        | 1540–1563                                  | iv    | 1193900.97 |
|    2 | c     | Holy Roman Empire Minor States × House of Luxembourg        | 1294–1414                                  | iv    |  918530.04 |
|    3 | c     | Anti-Kuomintang Coalition × Republic of China               | 1930–1931                                  | iii   |  681234.88 |
|    4 | c     | Burgundian Kingdom × Western Roman Empire                   | 443–450                                    | iii   |  635643.66 |
|    5 | c     | Holy Roman Empire Minor States × Swiss Confederation        | 1294–1394                                  | iv    |  628997.66 |
|    6 | c     | Comtat Venaissin × Kingdom of France                        | 1482–1672, 1677–1701                       | iv    |  529866.18 |
|    7 | c     | Duchy of Lorraine × Kingdom of France                       | 1700–1701, 1713–1733, 1748–1756, 1763–1768 | iv    |  529206.46 |
|    8 | c     | Electorate of Trier × Holy Roman Empire Minor States        | 1333–1430                                  | iv    |  510201.51 |
|    9 | c     | Holy Roman Empire Minor States × House of Habsburg          | 1294–1394                                  | iv    |  436720.34 |
|   10 | c     | County of Foix × Kingdom of France                          | 1540–1555                                  | ii    |  297670.56 |
|   11 | c     | Duchy of Bavaria × Holy Roman Empire Minor States           | 1294–1325, 1422–1428                       | iv    |  236281.27 |
|   12 | c     | County of Brabant × Holy Roman Empire Minor States          | 1294–1414, 1422–1428                       | iv    |   125410.9 |
|   13 | c     | Electorate of Hanover × Holy Roman Empire Minor States      | 1709–1740                                  | iv    |   82025.21 |
|   14 | c     | Holy Roman Empire Minor States × Margraviate of Brandenburg | 1326–1332                                  | iv    |   37741.16 |
|   15 | c     | Grand Principality of Moscow × Principality of Tver         | 1482–1486                                  | iv    |   34443.74 |
|   16 | c     | Hunnic Empire × Western Roman Empire                        | 451                                        | iii   |   19019.39 |
|   17 | c     | British East India Company × Nawabs of Bengal               | 1757–1761                                  | ii    |   17113.46 |
|   18 | c     | Capetian House of Anjou × Holy Roman Empire Minor States    | 1326–1343                                  | iv    |   11000.01 |
|   19 | c     | Kingdom of France × Principality of Orange                  | 1482–1571                                  | iv    |   10453.82 |
|   20 | c     | Giudicato of Logudoro × Taifa of Dénia                      | 1015–1017                                  | iii   |     9122.5 |
|   21 | c     | Giudicato of Cagliari × Taifa of Dénia                      | 1015–1017                                  | iii   |    7496.65 |
|   22 | c     | Giudicato of Arborea × Taifa of Dénia                       | 1015–1017                                  | iii   |    7007.99 |
|   23 | c     | Gorkha Kingdom × Kathmandu                                  | 1748–1756                                  | iv    |    5689.72 |
|   24 | c     | British East India Company × Danish India                   | 1763–1768, 1778–1793                       | iv    |    4838.84 |
|   25 | c     | German Confederation × Principality of Lippe                | 1815–1819                                  | iv    |    3383.64 |
|   26 | c     | French Directory × Holy Roman Empire Minor States           | 1796                                       | iii   |    2126.75 |
|   27 | c     | Confederation of the Rhine × Principality of Lippe          | 1814                                       | iv    |     762.73 |
|   28 | c     | Duchy of Bavaria × French Directory                         | 1796                                       | iii   |     606.38 |
|   29 | c     | Giudicato of Gallura × Taifa of Dénia                       | 1015–1017                                  | iii   |     145.31 |

### Evidence for the review queue

Numbers below refer to **Source review queue** ranks. Only slices with the indicated historical diagnosis contribute there. The regional and global tables include processing artefacts as well. A label describes the dominant issue for a row version, including where a single source interval straddles a historical transition.

#### East Asia first

- **3 · iii.** [The 1930 campaign](https://journals.sagepub.com/doi/abs/10.1177/0968344516685927) pitted a regional coalition against Chiang. [Q717809](https://www.wikidata.org/wiki/Q717809) denotes the war. Rows 12283 and 12289 continue together through 1931. [Wu, p. 16](https://knowledge.uchicago.edu/record/15906/files/Final%20Draft%20of%20MAPSS%20thesis_Di%20Wu.pdf#page=16) places the coalition's defeat in 1930. Review 1930 as competing control and 1931 as a likely date error (340,617.44 km²·yr each). Do not extend the campaign to match the row.
- **17 · ii.** [National Army Museum](https://www.nam.ac.uk/explore/battle-plassey) describes Mir Jafar's dependence after Plassey. Row 9563 has no MemberOf and [Q4083684](https://www.wikidata.org/wiki/Q4083684) identifies Bengal Subah with the Mughal Empire. Row 9571 belongs to (British Empire). Neither connects the Nawabs directly to the Company for this whole span. The British residual against Bengal is a separate b artefact.
- **23 · iv.** Gorkha covers Kathmandu in 1748–56, earlier than the [1768 conquest](https://tile.loc.gov/storage-services/master/gdc/gdcebookspublic/20/21/75/84/72/2021758472/2021758472.pdf#page=331). Check Gorkha's extent and the city polygon Q3037 separately before drawing a valley boundary.
- **24 · iv.** [Danish India](https://www.wikidata.org/wiki/Q912382) has no British parent. The [National Museum of Denmark](https://en.natmus.dk/historical-knowledge/historical-knowledge-the-world/asia/india/tranquebar/danish-era-1620-1845/) dates the sale to 1845. Check the [Serampore chronology including occupations](https://en.natmus.dk/fileadmin/user_upload/Editor/natmus/etnografisksamling/billeder/Serampore/Serampore_report_2010_web.pdf#page=14). The repeated Bengal patch around 88.41°E, 22.53°N warrants a location check as well as an enclave check. Do not infer a British dependency from containment.

#### Other regions

- **1, 10 · France.** A [1531 incorporation](https://www.larousse.fr/encyclopedie/autre-region/Bourbonnais/109769) calls the separate Bourbonnais fill into question. A dynasty label cannot identify all the affected estates. [Ariège archives](https://archives.ariege.fr/offre-culturelle-et-educative/histoires-de-lariege/lautorite/) distinguish Foix-Béarn authority through 1607 from the crown's higher authority. Foix is a possible layered lordship. Rows 7724 and 7735 link to the parenthesized grouping, not directly to ordinary France 7727. Retain both pending local evidence.
- **2, 5, 8, 9, 11–14, 18 · Imperial duplicates.** The “Minor States” row uses the [empire QID](https://www.wikidata.org/wiki/Q12548) yet is itself a member of (Holy Roman Empire). The other rows include fellow members. The same 5,317.19 km² original patch pairs with Bavaria (5721/5729), Brandenburg (5991/5940) and Trier (6046/6042), with zero pairwise symmetric difference in area. Audit the miscellaneous row for stale duplicates first. [Imperial fragmentation](https://www.cambridge.org/core/journals/american-political-science-review/article/tilly-goes-to-church-the-religious-and-medieval-roots-of-european-state-fragmentation/4EEE3598EF17E46DF0050C375C9FDD45) makes the attribution of individual estates uncertain. Even the Swiss nominal-subjection record names the empire, not Minor States. The iv diagnosis is provisional, especially for partial matches.
- **4, 16 · Rome.** [Settlement evidence, p. 52](https://storage.lib.uchicago.edu/pres/2006/pres2006-0099.pdf#page=52) describes division with inhabitants in 443 and uncertain terms. [The Hunnic incursion](https://www.cambridge.org/core/journals/journal-of-roman-archaeology/article/role-of-drought-during-the-hunnic-incursions-into-centraleast-europe-in-the-4th-and-5th-c-ce/C036810C421F7D04C2F6985E6B548F20) supports a 451 conflict. Neither establishes continuous control of every overlapping polygon.
- **6, 7, 19 · French boundaries.** Check the French fill for missing papal enclaves against [Vaucluse archives](https://francearchives.gouv.fr/fr/article/350923806). Check [Lorraine's 1766 incorporation](https://archives.meurthe-et-moselle.fr/content/lettres-de-noblesse-donn%C3%A9es-par-le-roi-stanislas-le-13-janvier-1766) against both early coverage and the duchy's persistence to 1768. Check whether France absorbs Orange prematurely against the [Orange status files](https://francearchives.gouv.fr/fr/facomponent/f2d4e2017e240b575512e36423c0b7004c622e25). The latter do not settle the earlier local frontier.
- **15 · Tver.** [Cambridge History of Russia](https://www.cambridge.org/core/books/abs/cambridge-history-of-russia/growth-of-muscovy-14621533/BCBC6FD430448E9337252DFBCE9069EE) dates annexation to 1485. Check Moscow's early coverage and Tver's late endpoint separately.
- **20–22, 29 · Sardinia.** [The 1015–16 campaigns](https://www.tandfonline.com/doi/full/10.1080/09503110.2024.2381951) support conflict. Check the 1017 endpoint and the representation of all four giudicati before mapping occupation.
- **25, 27 · Lippe.** [Lower Saxony archives](https://nla.niedersachsen.de/startseite/landesgeschichte/aus_den_magazinen_des_landesarchivs/2013/aus-den-magazinen-des-landesarchivs-oktober-2013-111222.html) place the Rhine confederation's collapse in 1813. Check the 1814 row. The [1815 federal list](https://www.bpb.de/system/files/dokument_pdf/Der_Deutsch_Bund_nach_dem_Wiener_Kongress_1815.pdf?download=1#page=1) and [Lippe P131](https://www.wikidata.org/wiki/Q14551680) support membership. Rows 10648 and 10653 lack a composite link. Review the encoding of the federation, without treating membership as subjection.
- **26, 28 · Rhine.** [The 1796 campaign and provisional terms](https://digital.library.unt.edu/ark%3A/67531/metadc822845/m2/1/high_res_d/dissertation.pdf#page=382) warrant an occupation review. Neither a treaty date nor a military advance fixes these boundaries.
- **Additional i check.** The Emirate of Kuwait against Third Saudi State, Kingdom of Hejaz and Nejd and Kingdom of Saudi Arabia repeats a thin western border strip (1922–31 and 1943–46, 225.85 km², 3.27 km width). The [Uqair equal-rights provision](https://library.law.fsu.edu/Digital-Collections/LimitsinSeas/pdf/ibs103.pdf#page=5) describes a zone extending to the sea. This strip around 46.83°E, 29.11°N does not depict that whole zone. A source border mismatch is plausible. Preserve it pending a treaty-boundary comparison.

## Removed from the default display

| Rank | Class | Source pair                                    | Years                           | Cause |   km²·yr |
| ---: | ----- | ---------------------------------------------- | ------------------------------- | ----- | -------: |
|    1 | c     | Teng × Xu                                      | -750–-451                       | i     | 15285.95 |
|    2 | c     | Brythons × Kingdom of Brycheiniog              | 540–859, 960–1039, 1066–1084    | i     | 14233.17 |
|    3 | c     | County of Berga × County of Urgell             | 1066–1071, 1085–1093, 1099–1110 | i     |  2458.77 |
|    4 | c     | Kingdom of Brycheiniog × Kingdom of Seisyllwg  | 878–899, 911–921                | i     |  1060.38 |
|    5 | c     | Duchy of Legnica × Duchy of Silesia            | 1279–1304                       | i     |   981.85 |
|    6 | c     | Kingdom of Brycheiniog × Kingdom of Deheubarth | 922–946                         | i     |   803.32 |
|    7 | c     | Duchy of Nassau × Grand Duchy of Hesse         | 1807–1808, 1814–1819            | i     |   524.11 |

## Reproduction

Run `npm run build:data` followed by `npm run audit:slivers`. The audit derives candidates from the untrimmed production merge, checks them across all views using the runtime border pass, then writes the row list, CSV and SHA-256 fingerprint. Unknown source overlaps stop generation for review. Revisit historical classifications on a new pin.

The fingerprint covers the row list, epoch manifest, every TopoJSON file, reviewed overlays and theory choices. `npm test` checks it when the manifest exists. CI repeats the check after building data because the first test run starts without generated files.

The TypeScript port reproduces all 32 directed cuts and all ledger areas within 1 m². For 23 retained class b entries, the clipping engines give different perimeters along nearly coincident group boundaries. Their effective widths differ, but class b is ineligible for cuts. The audit retries exhausted clipping queues on an 11-decimal degree grid.

Ed Chalstrey and James Bennett, [Cliopatria v0.2.2](https://github.com/Seshat-Global-History-Databank/cliopatria/commit/04b4e06bb4cce4f4834a057efbd23d4453619256), [Seshat Global History Databank](https://github.com/Seshat-Global-History-Databank/cliopatria), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), [release](https://zenodo.org/records/24518977), [Bennett et al.](https://doi.org/10.1038/s41597-025-04516-9). Honil simplified, quantized, partitioned, converted, merged, clipped and measured the data. The ledger and row list derive from these comparisons. See [credits and change notice](../licenses.md). Wikidata identifiers are CC0.
