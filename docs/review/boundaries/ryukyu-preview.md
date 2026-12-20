# Ryukyu display split

Correction to [B06](east-1500-coast.md). Mask 1044 at 123.8 E is **Iriomote**, as shown by the [Environment Ministry location bounds](https://kyushu.env.go.jp/okinawa/amami-okinawa/plans/area/pdf/b-5-j.pdf#page=5). The adjacent Ishigaki mask 1046 is outside the original feature. The earlier Ishigaki identification is withdrawn. Preserve the signed B06 report as the pre-split record.

[Okinawa history](https://www.mofa.go.jp/mofaj/gaiko/summit/ko_2000/outline/jp/okinawa/oki0301.html) places Amami, Miyako and Yaeyama in the early sixteenth century kingdom and dates the Satsuma intervention to 1609. Compare [Manila context](https://memory.nhcp.gov.ph/wp-content/uploads/2024/09/A-HISTORY-OF-THE-PHILIPPINES.pdf#page=78). Use low confidence for whole modern island outlines. Only separate already mapped components. No additional claim over neighbouring islands. Defer separate treatment of vassal relations from 1609.

| Source        | Dates     | Remove from source display and show as Q28025 |
| ------------- | --------- | --------------------------------------------- |
| Maynila 7563  | 1521–1525 | Miyako and Okinawa                            |
| Maynila 7605  | 1526–1571 | Iriomote, Miyako and Okinawa                  |
| Tokugawa 8149 | 1600–1601 | Same three and Amami Oshima                   |
| Tokugawa 8194 | 1602–1608 | Same four                                     |

[Four draft rules](ryukyu-draft.json). Use ryukyu-check.mjs to reproduce [application checks](ryukyu-check.csv) before and after promotion. Compare every retained fitted shape and test intersections. Check both date endpoints, mismatched rows, island indices and repeated application in tests/ryukyu.test.ts. The new selection identifies the depicted map interval separately from historical lifespan.

Run ryukyu-preview.ts with a clean coverage/boundaries/ryukyu-panel directory before promotion. Eleven pairs include 1520, 1572 and 1609 controls, seven Q28025 clicks with evidence links and the retained Maynila click. The release uses the same display merge in both comparison panes. Keep the B01 source graph separate.
