**Approved by the human reviewer on 2026-12-15 (`reviewed: true`) for both Yeseong recipes, together with the theory assignment on `unified-silla-676` and the theory assignment and 734 cutoff on `unified-silla-682`.**

# Silla’s northern frontier after unification · 676, 700 and 735

The question is how far Silla exercised control after the war. The default follows the older [우리역사넷 school text][school] and the district sequence in [강역][extent]. I did not establish agreement across the 2022 textbook editions. [Kim Byeong-nam, 2004][kim] supplies the alternative western river and eastern district. Only the abstract was readable. I found no accessible full text through KCI, [DBpia][db] or RISS. Both drafts have confidence **1**. No map image supplied coordinates.

## Inclusive slider intervals

- **676–681.** Start with the end of the war in [삼국의 통일][school]. Projecting [Kim’s late seventh-century reconstruction][kim] back to 676 may overstate initial control. [Kim Jong-bok, 2017][imjin] (abstract) places the immediate northwestern limit around the Imjin, with forts across it in 694 and construction near the Yeseong in 713. This supports staged expansion while challenging the early western endpoint.
- **682–734.** The [base identity change][audit] splits the recipes at 682. Kim Byeong-nam places expansion across the Yeseong under Seongdeok. [진과 성곽시설][fort] associates expansion north of the river with Tang recognition in 735 and also discusses northeastern defenses in 721. The toggle holds the earlier outline until the last year before recognition. This editorial cutoff may understate later advances. Neither account dates an unchanged border through 734.
- **735–747.** The comparison ends. The existing [682 recipe][default] retains its original coverage. Its new `theoryTo` field splits the build at 734, so [the continuation][tail] is unconditional and inherits the identical geometry, sources and review state. The next administrative change in [패강진][jin] is dated to 748. Returning to the default in 735 makes no claim that the whole frontier moved that year.

### Why Paegang has no separate toggle

[패강진][jin] lists two possible rivers. [패수][pae] explicitly identifies the river in the 735 recognition as the Daedong, as does [진과 성곽시설][fort]. I found no reconstruction deriving a different boundary from a Yeseong reading of that grant. Kim’s abstract concerns earlier territorial control.

## [676 · unified-silla-676-yeseong](overlay/unified-silla-676-yeseong.svg)

[Recipe](../../data-src/overlay/unified-silla-676-yeseong.json) · 676–681 · replaces `Q28456` and `Q28370` · confidence **1** · **5.89% unsupported** · unreviewed when drafted. Compare the [default](overlay/unified-silla-676.svg).

## [700 · unified-silla-682-yeseong](overlay/unified-silla-682-yeseong.svg)

[Recipe](../../data-src/overlay/unified-silla-682-yeseong.json) · 682–734 · replaces `Q715257` · confidence **1** · **5.89% unsupported** · unreviewed when drafted. Compare the [default](overlay/unified-silla-682.svg). SVGs show the first year of each interval.

### Shared anchors and limits

Coordinates are longitude, latitude from unique Earth P625 values. The pinned Natural Earth 10m rivers lack the Yeseong. The [river account][river] locates its mouth and middle valley. Modern stations locate districts along this corridor. They carry no claim about seventh-century settlements. **All inland joins are gaps.** The river section and the turn at Pyeongsan are provisional.

| Order | Anchor                                                                | Evidence and limits                                                                                                                                                                                                                   |
| ----- | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1     | [개풍](https://www.wikidata.org/wiki/Q705476) 126.4997, 37.9169       | [예성강][river] places Gaepung on the estuary. This inland proxy lies east of the mouth. Byeokrando Q12598150 lacks coordinates and the river Q487266 has conflicting points.                                                         |
| 2     | gap · 11 km                                                           | The westward bend reflects the offset of the district point. The old channel is unresolved.                                                                                                                                           |
| 3     | [예성강역](https://www.wikidata.org/wiki/Q12607628) 126.3984, 37.9738 | [예성강철교][bridge] locates this crossing upstream of Byeokrando.                                                                                                                                                                    |
| 4     | gap · 22 km                                                           | The lower river course is unknown at this scale.                                                                                                                                                                                      |
| 5     | [금천역](https://www.wikidata.org/wiki/Q6443781) 126.4755, 38.1635    | [예성강][river] places Geumcheon on the middle reach and describes the railway corridor. County Q705207 has multiple positions.                                                                                                       |
| 6     | gap · 7 km                                                            | No historical bank alignment to Hanpo.                                                                                                                                                                                                |
| 7     | [한포역](https://www.wikidata.org/wiki/Q5649480) 126.4525, 38.2269    | [예성강][river] identifies Hanpo as an upstream navigation point.                                                                                                                                                                     |
| 8     | gap · 12 km                                                           | The course to Pyeongsan is uncertain.                                                                                                                                                                                                 |
| 9     | [평산](https://www.wikidata.org/wiki/Q707881) 126.4167, 38.3333       | The other end of the [named middle reach][river]. No evidence fixes where the frontier left the valley.                                                                                                                               |
| 10    | gap · 123 km                                                          | [Kim][kim] gives no intervening passes in the abstract. This is the largest uncertainty.                                                                                                                                              |
| 11    | [안변역](https://www.wikidata.org/wiki/Q493290) 127.5010, 39.0472     | [안변군][east] places the station in the coastal district named by [Kim][kim]. County Q484890 has two positions.                                                                                                                      |
| 12    | 동해·남해·서해 연안                                                   | Follow the mainland as in the [previous review][prior]. The unsupported approaches run about 11 km to the east coast and 9 km from the estuary shoreline (126.4119, 37.8768) to Gaepung. The long coastline dominates the percentage. |

## Base fit and review decisions

I checked both choices with `findEpoch`, `toPolities` and `mergeYear` for every year 676–747. Only Silla changes through 734. Results match from 735 onward even with the alternative saved. For each base epoch I intersected the draft with retained neighbors and subtracted them from the area lost on switching. Areas are approximate raw spherical km² using polygon-clipping and D3 with a 6,371 km radius, before land masking. Existing base gaps are excluded.

| Years   | Default area omitted | Overlap with retained Tang | Newly blank on switching |
| ------- | -------------------: | -------------------------: | -----------------------: |
| 676–681 |               17,352 |                     33,124 |                    2,169 |
| 682–734 |               17,352 |                          0 |                   17,352 |

No other retained neighbor overlapped the alternative. Much of the early difference exposes Tang already present beneath Silla. The [earlier review][prior] discusses the former Baekje conflict. The comparison SVGs only show replaced rows. Blank land leaves control unresolved.

Please review the two date extrapolations, Gaepung bend, inland turn, long gap and Tang overlap. Re-approve the theory assignment on [676](../../data-src/overlay/unified-silla-676.json) and the assignment and cutoff on [682][default]. Neither original anchor list changed. The reviewed-only build hides the question when only the default is available. In development use `?year=700&theory=silla-north-yeseong`. Regenerate with `npm run build:data` and `npm run review:overlay`. [Licenses and change notice](../licenses.md) apply.

[school]: https://contents.history.go.kr/mobile/ta/view.do?levelId=ta_m61_0050_0010
[extent]: https://encykorea.aks.ac.kr/Article/E0001279
[kim]: https://www.kci.go.kr/kciportal/landing/article.kci?arti_id=ART000939779
[db]: https://www.dbpia.co.kr/journal/articleDetail?nodeId=NODE08806585
[imjin]: https://www.kci.go.kr/kciportal/ci/sereArticleSearch/ciSereArtiView.kci?sereArticleSearchBean.artiId=ART002202415
[fort]: https://contents.history.go.kr/mobile/nh/view.do?levelId=nh_009_0030_0040_0030
[pae]: https://encykorea.aks.ac.kr/Article/E0059801
[jin]: https://encykorea.aks.ac.kr/Article/E0059791
[river]: https://encykorea.aks.ac.kr/Article/E0037956
[bridge]: https://encykorea.aks.ac.kr/Article/E0037959
[east]: https://encykorea.aks.ac.kr/Article/E0034740
[prior]: overlay-balhae-unified-silla.md
[audit]: ../east-asia-audit.md
[default]: ../../data-src/overlay/unified-silla-682.json
[tail]: overlay/unified-silla-682-from-735.svg
