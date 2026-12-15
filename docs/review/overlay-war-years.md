**Approved by the human reviewer on 2026-12-15 (`reviewed: true`) for `joseon-1595` and `joseon-1636`.**

## Joseon during the invasions

Both recipes relabel part of one Cliopatria row as 조선 (Q28179). They use the base Joseon span of 1395–1897 for panel consistency, confidence 2 and no theory switch. Neither enters production before approval. The dates below select entire base epochs. They do not date the wars.

- **1595–1599** · [recipe](../../data-src/overlay/joseon-1595.json) · [SVG](overlay/joseon-1595.svg). [임진왜란](https://encykorea.aks.ac.kr/Article/E0047674) and [우리역사넷](https://contents.history.go.kr/mobile/kc/view.do?code=kc_age_30&levelId=kc_n305200) describe the withdrawal from Hanyang in 1593. [정유재란](https://encykorea.aks.ac.kr/Article/E0050692) records the renewed inland advance in 1597. The note distinguishes that advance from the final retreat to southern coastal forts and withdrawal in 1598. [서생포왜성](https://encykorea.aks.ac.kr/Article/E0027861) describes one of those bases. No individual fort is mapped.
- **1636–1639** · [recipe](../../data-src/overlay/joseon-1636.json) · [SVG](overlay/joseon-1636.svg). [병자호란](https://encykorea.aks.ac.kr/Article/E0023151) and [우리역사넷](https://contents.history.go.kr/mobile/kc/view.do?code=kc_age_30&levelId=kc_i302800) describe the Qing invasion, surrender of Injo and withdrawal in 1637. The source row is labeled Later Jin. Its name outside Korea is unchanged.

### Mask and borders

The [1911 mask](overlay-japanese-rule.md) follows the Natural Earth Yalu and Tumen via the reservoir gap and Baekdu. Its offshore closure via Ulleungdo, the Korea Strait, Taejongdae and the Yellow Sea avoids Tsushima. Ulleungdo is only an anchor here. No land is added. Review the unsupported reservoir, headwater and offshore joins shown in red. They account for 72.26% of each construction mask and 0% and 4.02% of the respective selected outlines before hiding internal edges.

Teal in the SVGs shows the selected footprint. The globe uses Joseon's fill for both pieces and omits shared strokes, including partial edges at river crossings. Click the corrected piece for the war note. The base Joseon piece retains its own source.

### Point checks

D3 containment on the full merged epochs gave the following results at both endpoints. The [offline tests](../../tests/war-years.test.ts) use the two relevant rows from each epoch and check production against each recipe's review flag.

| Probe (longitude, latitude) | Base 1595 and 1599 | Base 1636 and 1639 | Review build, all four years |
| --------------------------- | ------------------ | ------------------ | ---------------------------- |
| 서울 (126.978, 37.566)      | Q319531            | Q1062546           | Q28179                       |
| 개성 (126.55, 37.97)        | Q28179             | Q1062546           | Q28179                       |
| 대구 (128.60, 35.87)        | Q319531            | Q28179             | Q28179                       |
| 경주 (129.22, 35.85)        | Q319531            | Q28179             | Q28179                       |
| 부산 inland (129.05, 35.23) | Q319531            | Q28179             | Q28179                       |

In 1595–99 all seven remaining Japanese components retain Q319531, including Tokyo and Kyushu. Shenyang stays Q9903 and Yanji has no hit. In 1636–39 Shenyang and Yanji retain Q1062546, Tokyo and Kyushu retain Q205662. The Tsushima probe (129.33, 34.42) has no polygon in either epoch. The four adjacent years 1594, 1600, 1635 and 1640 retain the entire base and all five Joseon hits.

### Slivers

The 1595 selection is one intact component of 31,612.59 km². The 1636 selection includes a 29,074.05 km² main piece and **21 smaller pieces totaling 1,240.87 km²** along the simplified frontier. The largest is 279.04 km². No threshold removes them. Selection and remainder have zero planar overlap in both epochs.

For comparison with [1946](overlay-1946.md), intersect the two outputs with independent 1948 base rows using polygon-clipping, rounding input degrees to nine decimals to avoid ring assembly errors. Measure spherical areas with D3 and a 6,371 km radius. These figures measure differences between simplified boundaries. They are separate from the component counts above.

| 1636–39 comparison                  | Pieces | Total km² | Largest km² |
| ----------------------------------- | -----: | --------: | ----------: |
| Remaining Q1062546 inside 1948 Q423 |     17 |    250.55 |      158.68 |
| Relabeled piece inside 1948 Q17427  |     24 |  1,320.48 |      279.04 |

The selection has no intersection with 1948 Q15180. All three comparisons are zero in 1595–99. Review the river discrepancies before approval, especially near Sinuiju (124.4, 40.1), which changes to Q28179 in 1636–39.

Run `npm run build:data` and `npm run review:overlay`. Compare `?year=1595&camera=38,127.5,0.35` and `?year=1636&camera=38,127.5,0.35` with the adjacent epochs. [Cliopatria credits, license and change notice](../licenses.md) apply.
