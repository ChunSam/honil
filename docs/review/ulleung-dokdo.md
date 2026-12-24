# Awaiting human review · Ulleungdo and Dokdo, 512–2024

Six draft groups in `data-src/island-groups.json` (`reviewed: false`, confidence 1). They replace the approved group `ulleung-dokdo` of 1800–1913, whose shapes and owners stay the same; only its panel text changes. A production build drops drafts, so **do not merge before approval**: Ulleungdo would lose its colour in 1800–1910.

| Years                | Shown as                            | Evidence                                                                                                                                                                                                                 |
| -------------------- | ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| before 512           | blank                               | Usan-guk was a polity of its own.                                                                                                                                                                                        |
| 512–891              | Silla                               | Isabu made Usan-guk submit in 512; it sent yearly tribute ([Usan-guk](https://encykorea.aks.ac.kr/Article/E0039942), [Dokdo](https://encykorea.aks.ac.kr/Article/E0015953)).                                             |
| 892–929              | blank                               | Usan-guk acted on its own again during the Later Three Kingdoms, without a date in the source. 891 is where the other approved Silla islands end.                                                                        |
| 930–1259, 1363–1391  | Goryeo                              | Envoys brought tribute in 930 and received offices; later under Uljin ([Ulleungdo](https://encykorea.aks.ac.kr/Article/E0040438)).                                                                                       |
| 1260–1362            | blank                               | The base map has no Goryeo in these years. The islands must not go to the Mongols or the Yuan.                                                                                                                           |
| 1392–1897, 1898–1910 | Joseon, Korean Empire               | Residents were moved ashore but officials kept inspecting; annals of 1454 ([MOFA](https://dokdo.mofa.go.kr/kor/dokdo/faq02.jsp)); Imperial Edict No. 41 of 1900 ([MOFA](https://dokdo.mofa.go.kr/kor/dokdo/reason.jsp)). |
| 1911–1945            | Korea under Japanese rule           | Dokdo only; the approved overlay already draws Ulleungdo. Japan took Dokdo in 1905 as part of taking Korea.                                                                                                              |
| 1946–1947, 1948–2024 | US military government, South Korea | SCAPIN 677 of 29 January 1946 left both islands out of Japan (same sources).                                                                                                                                             |

Judgements to confirm:

- Whether tribute from 512 counts as Silla's territory. Textbooks and the Encyclopedia of Korean Culture say so; one paper disputes it. The panel says that direct rule is uncertain.
- Dokdo goes with Ulleungdo from 512. That follows the records quoted by the Foreign Ministry, which place both islands in Usan-guk.

## Label

The island is less than a pixel wide, so a click could not hit it. The 독도 label is now a button: it selects the polity that paints Dokdo in that year, by mouse, touch or keyboard. In blank years it does nothing.

## Checks

- 1,113 tests, among them the owner of both islands around every change of the base map from 490 to 2024.
- Every drawn row of 534 sample years from 3000 BC to 2024 was compared with `main`. Only the Korean rows named above changed.
- Browser: 18 years from 500 to 2024 at 1366×800 and 1700 at 390×844.
- Years from 512 to 1499 load a file of 2.4 KB instead of the full group file.

Preview: `VITE_ISLAND_PREVIEW=1 npx vite build`.
