# B06 · Lantau coast · user-approved revision

The [Hong Kong Chronicles, chronology](https://www.chunghwabook.com.hk/upload/files/2022/11_04/f463b8a4f47c6200ba4cce4e371aa0f7.pdf#page=10) entries for 214, 204 and 111 BCE report jurisdiction over the Hong Kong area. The Pak Mong archaeological record alone cannot establish a border. Match only the periods when the regional attribution and the existing Lantau assignment agree. The proxy uses [Natural Earth 10m land](https://github.com/nvkelso/natural-earth-vector/blob/ca96624a56bd078437bca8184e78163e5039ad19/geojson/ne_10m_land.geojson) polygon 1371, licensed as public domain, in longitude and latitude. Its modern outline is illustrative. The separate coastline file adds a vertex and about 0.00141 km² outside the rendering mask. The recipe checks the SHA-256 of the single land ring. Do not infer control of other islands, including [Chek Lap Kok](https://www.amo.gov.hk/en/visitor-centre/exhibitions/panels/oe_lantau_island/index.html), from settlement history.

| ID                    | Years BCE | Prior                           | Draft                          |
| --------------------- | --------- | ------------------------------- | ------------------------------ |
| qin-210-bce-lantau    | 210–207   | [210](lantau-qin-before.jpg)    | [210](lantau-qin-draft.jpg)    |
| nanyue-204-bce-lantau | 204–112   | [150](lantau-nanyue-before.jpg) | [150](lantau-nanyue-draft.jpg) |
| han-110-bce-lantau    | 110–1     | [110](lantau-han-before.jpg)    | [110](lantau-han-draft.jpg)    |

The user approved the three displayed recipes after preview on 2026-12-17 KST. Confidence 2. The dates leave 206–205 and 111 BCE unchanged. For each entry the preceding recipe hash is in the [draft manifest](lantau-draft.sha256). Archived inputs in `coverage/boundaries/pre-lantau/` include the previous rendering and recipe loader, baseline files and production build.

## Regression and evidence

The first implementation changed the subdivision of a segment on the mainland. In 210 BCE it dropped 41.791 km² of dry land and introduced 13.546 km² elsewhere. Preserve the original segment's sampling grid for complete patches on surviving fragments. The added test reproduces the failure without external data. Run `node scripts/boundaries/lantau.ts` after the inventory. It compares the displayed polygons with and without these recipes at both ends of each frame, across theory variants and at transition dates. All 61 affected samples had a 121.916 km² gap before and no remaining gap, measurable excess or loss after (threshold 1e-7 km²). Other polities and remote components were identical. For 210 BCE the unfilled shore measured 54.453 km and its maximum distance to any original fill of the same country was 16.530 km in the local plane at 22.27°N. The distance calculation refines the bound within one metre in that plane. This is not an estimate of historical accuracy.

Normal build and development preview camera 22.27 N, 113.94 E, 0.08, 1138×955 with the guidance dismissed, crop (288,410) of 160×128. [24 clicks](lantau-picks.json) show two additions with the chronicle source and two water controls for each camera. Rotation at 110 BCE reached [113.409404 E](lantau-west.jpg) and [114.470390 E](lantau-east.jpg). After zooming out to 0.181777 the [return to 0.08](lantau-zoom.jpg) preserved the island.

Independent /root/lantau_check “란타우섬 세 초안의 독립 기술 검증을 통과”. The reviewer ran 33 tests and checked 2,244 shore references, 34 states, 61 area comparisons, nine images and 24 picks. This interim decision covers the drafts only.

## Production recheck

[Qin](lantau-qin-production.jpg), [Nanyue](lantau-nanyue-production.jpg) and [Han](lantau-han-production.jpg) reproduced the expected two land picks with chronicle links and two water controls. Extra transition controls at [205 BCE](lantau-205-control.jpg), [204 BCE](lantau-204-control.jpg) and [111 BCE](lantau-111-control.jpg) returned the new coverage only at 204 BCE. [24 production clicks](lantau-production-picks.json).
