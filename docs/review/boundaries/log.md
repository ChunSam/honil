# Worldwide boundary rebuild review

## B01 — Production inventory

Rebuild the production inputs on Node 26, then run `npm run audit:inventory` and `npm test -- tests/boundary-inventory.test.ts`. The [summary](inventory.json) pins the local GeoJSON and the reproducible manifest under `coverage/boundaries/inventory.jsonl` by SHA-256. This stage inventories coverage. It makes no claim about map accuracy.

Each line identifies one file, inclusive interval, choice set and active recipe IDs. Inputs are tuples of source row, polity ID, zero-based output references, targeting recipes and member row IDs. Outputs give the polity ID, overlay key, source lineage, per-component arrays of ring edge counts and merged geometry digest. A segment address appends output, component, ring and edge indices to the view key. Index zero is the exterior ring. The manifest represents the production merge before display adjustments.

The 5,024 selectable years have one default each and all available alternatives. The year zero is excluded. The first two Sumer rows end before the slider. Of 2,055 input occurrences without a displayed descendant, 2,054 are groups with empty residuals and one is removed under the Liaodong interpretation. The six source-only identifiers listed in the summary all represent fully covered groupings. Four identifiers enter through reviewed overlays. Hence 1,526 minus six plus four yields 1,524. There are 158,149 component occurrences and 5,790,929 edge occurrences across views, counting repeated geometry.

Approved 2026-12-16 KST by independent session `/root/b01_review`. Verdict “B01 approved for the supplied hashes.” Inventory script b498d3a9, frame export 9ae2c1a7, test 9e78bde3, package 87ca4323 and summary c9dc39c1. The reviewer reproduced the inventory digests and 13 targeted tests and independently matched all in-range rows. Row 899 accounts for the single Liaodong removal. Initial JSON formatting was corrected before review. Typecheck, lint, format, all 567 tests and diff checks passed. No rendering change.

## B02 — Failing baseline

The unmodified production preview is archived locally under `coverage/boundaries/b02/dist` with index 64663c9c and globe bundle c53490f2. Browser crops are the 736×810 map at (0,70) on a 1138×955 viewport. The seven camera positions follow the [plan](../boundary-rebuild.md). See [France](france-before.jpg), [Italy](italy-before.jpg), [Seto](seto-before.jpg), [Seto modern](seto-modern-before.jpg), [Korea](korea-before.jpg), [Europe](europe-before.jpg) and [northeast Asia](northeast-before.jpg). No browser console errors appeared.

Run `node scripts/boundaries/baseline.ts` to generate [metrics](baseline.json) and the local per-ring file `coverage/boundaries/baseline.csv`. View, output, part and ring are zero-based, ordered by B01 and the display transforms. All 163,059 ring occurrences across 45,760 fills were scanned, including those skipped by shoreFit. Flags indicate land samples with water within 0.25 degrees outward, consecutive short near-axis turns and edges at least one degree long. These are candidates for investigation, including legitimate borders. A single long edge can cross many samples. No automatic transfer of sovereignty follows from a flag.

The fixed JPEG controls detect water/neutral/fill transitions of at least two neutral pixels in horizontal and vertical scans. France gives 459 and Italy 779, both failing the coarse regression screen of over 50 transitions. The counts are scan crossings, not separate defects. They are sensitive to the palette and do not replace the independent ownership mask in B04. The Seto control reproduces the historical triangulation bridge on the unprotected source and checks its absence on protected caps. Existing tests cover three-way junctions, overlaps and narrow channels.

Initial submission. Baseline script ecdd4da7, baseline tests 56bc5afa and mesh tests 8bc45b12. Run `npm test -- tests/{boundary-baseline,shared-borders,border-display,shore-fit}.test.ts` for 14 passing checks. No production geometry changed.

The first B02 review requested a wrong-island positive control. A separate ownership mask fixture now rejects painted neutral islands, wrong owners, water fill, missing owners and incomplete masks. The control failed before implementation. Browser captures used the default map at the listed URL with no layer changes, at one saved image pixel per CSS pixel. Browser devicePixelRatio and cache warmth were not recorded. Visible detailed shorelines settled and no console errors appeared. Tile-by-tile network completion was not instrumented. These baseline captures cannot certify B09 readiness.

2026-12-16 KST, independent session `/root/b02_review` after correction. “B02 approved for 17fd8816, 4c6daca3 and 8bc45b12.” All 15 tests passed independently. All 163,059 ring keys and seven screenshot counts and hashes matched. Approval covers the baseline only.

## B03 — Evidence register

2026-12-17 KST. Independent session `/root/b03_review` confirmed “B03 승인합니다.” Generator 03e13ec2, tests 515acb62, [source policy](sources.md) 4e5ab46a and [catalogue](evidence.json) 6b3d0d6a. The initial file lookup missed the split 735 continuation. After correcting its link to the 682 recipe, the reviewer independently verified the ledger hash and all 535 views, 158,149 parts and 5,790,929 edge occurrences against B01. All 66 targeted tests, typecheck, lint, event and overlay validation passed. The six known warnings remain. Approval covers provenance and screening only. Positional accuracy remains open.

## B04 — Shared segment graph and diagnostics

Run `npm run audit:graph` after rebuilding data. Each file in `coverage/boundaries/graphs/` is indexed by B01 view. Arc indices and their bitwise complements identify the same segment in opposite directions. Endpoint coordinates are retained exactly and ring indices address individual components and holes. Unequal source segmentation is not silently snapped. Coast, river and tripoint anchors can be addressed by view, path and vertex. The renderer still uses the previous pipeline.

All 5,790,929 edge occurrences round-trip exactly through 4,815,346 canonical segments, including 975,583 segments with multiple output owners. The [warning list](graphs.json) records 145 strict interior crossing candidates using zero-based view, output, component and ring indices. They involve Q1275225, Q3167772, Q12548 and Q33296. They remain baseline findings for adjudication. The crossing diagnostic does not infer the ownership of coincident or partially overlapping borders.

Screen probes use the map's camera and crop in CSS pixels at 1×. Expected owner, observed pick, RGB swatch and land mask are separate inputs. Out-of-frame probes fail. The 18-channel tolerance is for the fixed JPEG captures. Swatches alone are insufficient evidence of ownership. Run `npm test -- tests/boundary-graph.test.ts tests/reuse.test.ts tests/border-display.test.ts tests/shore-fit.test.ts tests/shared-borders.test.ts`. All 21 checks passed, as did typecheck, lint, formatting and diff checks. No new historical assignments.

2026-12-17 KST. Initial review rejected incomplete probes, missing pixel data and unlinked layer IDs. The revised graph stores exact endpoint keys. `npm run audit:control` checks inventory, source, display and graph references and six synthetic owner and pixel fixtures on real detailed land tiles 486 and 487. Invalid pixel buffers, missing observations and deliberate seam and pole defects fail. All 22 targeted and 579 full tests passed. Independent session `/root/b04_review` confirmed “B04 approved for 1905aa24, 8eaa6850, fa13236f, and 4ac261a1.” The reviewer checked both anchors of 4,815,346 arcs. Browser picks are due in B05. The 145 baseline flags remain open.

## B05 — Pilot in progress

2026-12-17 KST. See [pilot comparisons and reproduction](pilot.md) and the [pilot file hashes](pilot.sha256). User approval of the six 1815–1819 Dalmatian island recipes is pending. Session `/root/b05_data_review` reported “No blocker to presenting the six drafts for review.” This is not milestone approval. The reviewer independently checked all six sources, 28 focused tests and the overlay and event validators. The test now explicitly checks draft exclusion instead of inferring the expected result from each file. The normal build contains 21 previously reviewed features. There was no merge or deployment.

2026-12-17 KST. Session `/root/b05_review` reported “B05 수정본의 셸 검증은 통과했습니다. 단계 승인은 보류합니다.” The reviewer reproduced the 538 correction, 15 screen probes and 16 targeted tests, but lacked an independent live browser. After review, a new regression test catches equal-area shifts of an intersection and a second one checks that a neutral island remains unselected. The final candidate requires fresh review after any user-approved promotion.

Final interim check. Session `/root/b05_review` verified all 41 hashes, four pilot tests, the spatial overlap difference for six combinations and the neutral island control. Verdict “두 보완 사항 모두 셸 검증을 통과했습니다. B05 승인은 보류합니다.” All 594 tests, typecheck, lint, formatting, data validators, production filtering and diff checks passed. Neither a user decision nor the independent post-promotion browser check has been recorded.

## 2026-12-17 KST — Promotion and revalidation

After seeing the B05 preview, the user approved the six named recipes. Each file matches its archived trial hash with only the reviewed flag reversed. The earlier measurements above describe the previous build. The local comparison snapshot is in `coverage/boundaries/pre-approval/`. Node 26 rebuilt all inputs and validated 27 overlays and 124 events. The isolated sliver audit reproduced the same 535 frames, CSV and sliver list. Only the input fingerprint changed.

B01 re-approved by `/root/b01_promotion` with “B01 재승인합니다.” All 535 views reproduced. Only view 444 changed, covering 1815–1819. Row 10609 lost 11 edges at the overlap and six islands added 202. The new inventory c1c323c2 and summary 62efb70a contain 45,766 output instances, 158,155 components and 5,791,120 edge occurrences. Both inventory tests passed.

The initial B02 recheck (b9c5c5df) matched the inventory, but the comparison of rendered contours revealed unintended changes to the Papal States and Modena. B01 and B02 were reopened. The corrected clipping operation retains collinear junctions and untouched components. B01 verdict from `/root/b01_promotion` was “B01 수정본을 재승인합니다.” The final summary 66082a9a and inventory dc9266e6 supersede the previous numbers. There are 5,791,132 edge occurrences. The 8.313405 km² removed from the Austrian base matches exactly its overlap with Brač. The other countries’ displayed boundaries match the previous version. All four tests passed.

`/root/b02_promotion` confirmed “B02 re-approved for 6c64f7f4 and CSV 9b36cdd6.” All 163,065 ring keys match. Only ring 444,99,5,0 and six new island rings differ. All seven original image controls match B02. All 31 targeted tests passed locally and seven were repeated independently.

`/root/b03_promotion` confirmed “B03 승인합니다.” Catalogue be27e4aa and policy 854ec6d3 cover 27 variants and 158,155 components. All 80 local tests and three independent checks passed. The six added contours remain modern geographic proxies.

`/root/b04_promotion` confirmed “B04 re-approved for 43ee6a4e.” Only graph 444 changed. Its 99,5,0 ring gained one edge, and outputs 141–146 added 202. Both graph versions passed endpoint and closure checks. All 145 prior warning keys persist on the same four IDs. The shared count stayed at 975,583. The control audit and 31 local and six independent tests passed.

B05 approved by `/root/b05_promotion` for [manifest a38011d2](approved.sha256). Verdict “B05 시범 검증을 승인합니다.” All 595 local tests and validators passed. The reviewer checked 42 observations, 19 tests and all nine production camera counts. Because the reviewer's browser was unavailable, the implementer captured fresh images and observations at the reviewer's requested camera. The reviewer independently compared the detailed land mask, pixels and four membership scenarios. See the [original](reviewer-before.jpg), [pilot](reviewer-approved.jpg), [original clicks](reviewer-before-picks.json) and [pilot clicks](reviewer-picks.json) for 1817 at 42.95, 17.1, 0.08. Korčula was added. The channel remained water. Western Pelješac at 17.1323,43.0104 remains unassigned. Eastern Pelješac at 17.4265,42.9469 is assigned only by the experimental sweep. Both require review in Europe 1800–1913. [Hrvatska enciklopedija](https://www.enciklopedija.hr/clanak/peljesac) supports a Habsburg assignment from 1815, but precise geometry is unverified. This approval does not authorize the experimental sweep for all states.

## 2026-12-17 KST — Zhoushan promotion

The user explicitly approved both [Zhoushan previews](east-bce.md). Against [the draft manifest](east-draft.sha256), the two recipe files differ only in their reviewed flag. The previous summaries and local production build are archived in `coverage/boundaries/pre-zhoushan`. Node 26 rebuilt the data. The production build contains 29 reviewed overlays. Removing the two additions reproduces all 27 preceding features in order. The existing six evidence warnings persist. All 124 events passed validation.

B01 initially produced an artificial slice from year zero to −1 after the Han recipe ended. The exporter now excludes empty historical ranges. Tests first reproduced this, then passed. The repeated isolated sliver audit matched all 535 frames, the original CSV and the sliver list. Independent /root/zhou01 “B01 수정본을 재승인합니다.” Summary 13b78e5f and ledger 369fe63e. Four tests passed. Of 535 states only 69–71 and 74–103 changed. Normalize output references by identity when comparing the Liaodong and peninsula options. The 502 other states and all other polity geometries are identical.

B02 independent /root/zhou02 “B02 수정본을 재승인합니다.” Summary 5070c522 and CSV 9c300413. All 45,799 instances and 163,131 ring keys checked. The seven original screen controls matched. All 22 targeted tests passed.

B03 independent /root/zhou03 “B03 수정본을 재승인합니다.” Catalogue 3a7ded60, ledger 23a93776 and policy 5bbb9b02. All 158,221 components and 5,794,630 references checked. The 27 preceding recipes remain unchanged. All 14 targeted tests passed.

B04 independent /root/zhou04 “B04 수정본을 재승인합니다.” Summary b1776040 and graphs aa0f0cc9. The 33 changed states each added 37 pairs of oppositely directed references. There are 4,817,826 canonical segments and 976,804 shared segments. No new warnings. The previous 145 crossing candidates on four IDs remain open. All 15 tests passed.

B05 independent /root/zhou05 “B05 시범 검증을 재승인합니다.” The isolated pilot build under `coverage/boundaries/zhou-pilot/` reproduces 41 of 42 original manifest entries. The new overlay payload c51b5288 reproduces the original hash when the two approved BCE entries are removed. All 32 tests passed. The reviewer compared the prior camera and pick evidence with the new build. The original pilot years and merged geometries are unchanged. The [promotion manifest](zhoushan-approved.sha256) includes the new normal-build picks and images. Experimental worldwide shore fitting remains disabled.

## 2026-12-17 KST — Lantau promotion

After explicit approval of the three [Lantau previews](lantau.md), only the reviewed flags changed. Node 26 regenerated the data. Thirty-two overlays and 124 events passed. The same six legacy evidence warnings persist. The isolated sliver audit reproduced the CSV and sliver list for 537 frames. The new production build includes all 32 reviewed variants.

B01 /root/lan01 “B01 수정본을 재승인합니다.” Summary ed82ad13 and inventory d5c0a051. Seven targeted tests locally and 13 independently. Changes inside two epochs at 204 and 111 BCE add two default views, bringing the total to 524 default and 13 alternative views. Comparing each view to the archived interval containing it, 34 views add a single Lantau supplement, 503 retain the old output. All 535 previous views are represented. The local crosswalk in `coverage/boundaries/lan-views.json` records the current view, former view and changed ID or null.

B02 /root/lan02 “B02 수정본을 재승인합니다.” Summary cf4468b3 and CSV 5fe34cea. The independent reviewer verified 45,926 displayed instances and 163,398 ring keys, all seven fixed images and 24 tests. Changes confined to approved recipients.

B03 /root/lan03 “B03 수정본을 재승인합니다.” Catalogue 1486436c, ledger e53c9298 and policy 47ffb3bb. All 158,487 components and 5,806,574 references checked, including 29 prior recipes and the three Lantau additions. All 17 targeted tests passed.

B04 /root/lan04 “B04 수정본을 재승인합니다.” Summary 32d5bf41 and graph de799d8f. All 537 states checked, including 18 new shared segments in opposite directions for each affected state. 4,827,706 canonical segments, 978,868 shared. The same 145 crossing warnings on four IDs persist after remapping the view numbers. All 18 targeted tests passed.

B05 /root/lan05 “B05 시범 검증을 재승인합니다.” Pilot build 817dee20, payload b02c7be2. Independent tests 35 passed. The archived and current display geometries matched in both modes for nine years (18 hashes). The reviewer used saved captures and 24 new Lantau production clicks. See the [current manifest](lantau-approved.sha256). This does not enable pilot mode in the normal build.

B06 BCE East Asia /root/east06_gate withheld approval at fe9347b9. Independent tests 24 passed. The reviewer confirmed the two island corrections and the two water clicks at Haitan. Outstanding work includes attribution of partial land and inherited references, widths, lengths, overlap and exposed edges. See [follow-up measurements](east-bce.md#first-gate-return-and-follow-up-measurements). B07 remains blocked.

B06 BCE East Asia /root/east06_gate withheld approval at 7857c46e. Independent tests 30 passed. All partial observations were represented but 141 mainland windows were missing from the area scan. Neighbouring fills, screen exposure and political evidence remained open. See [second return](east-bce.md#second-return--all-coastal-windows).

Further evidence on the west-facing bridge at view 84. The [Academy of Korean Studies entry for Onchon](https://encykorea.aks.ac.kr/Article/E0038875) describes extensive reclaimed plains. It supplies no dated polygon for this particular strip. The [Gwangnyang Bay entry](https://encykorea.aks.ac.kr/Article/E0005091) records historical port works at Nampo. Neither proves that every point of the gap was land in 100 BCE or that all of it was sea.

B06 BCE East Asia /root/east06_gate withheld approval at cc1208fb. All 33 independent tests passed. The reviewer confirmed the new 964 windows, three widths and the documented peninsula gap. Attribution, ocean intrusion and exposure remained unresolved. See [display mask follow-up](east-bce.md#display-mask-and-evidence-identities).

B06 BCE East Asia /root/east06_gate withheld approval at a06e9e33. Independent tests 35 passed in eight files. The reviewer verified depth ordering, the mask split, three ledger hashes and the mapping from 56,730 inherited references to 56,164 investigation keys. The inland screen can be separated for B07, without declaring those 32,489 occurrences correct. The [coastal evidence queue](coastal-queue.csv) added after review lists the remaining 24,241 references (23,899 dated keys) by 35 polity IDs and 117 source groups. First and last are outer bounds, with exact intervals and co-owners in investigation.jsonl. The four count columns partition occurrences. Search sectors are leads only. Rebuild with `npm run audit:coast-review`. The queue has no completion credit. The open requirement is independent dated evidence of jurisdiction, followed by verification of omissions and incursions against that evidence. B07 has not started.

B06 BCE East Asia 16b2ae07 /root/b06_disposition explicitly approved the gate and transfer of all 24,241 documented holds. Independent tests 60 passed and both island masks were remeasured. Credit for the holds remains zero. Keep 117 Qin/Qi chronology conflicts, the six unsupported-share warnings and oblique inspection of 9,716 candidate exposures open. The 145 legacy crossings occur from 523 CE onward. The reviewer did not recapture the unchanged map. See [research](east-decisions.md) and [manifest](east-disposition.sha256).

B07 BCE East Asia 6e548350 /root/b07east_review approved transfer of 37,241 precision holds with zero credit and passage to B08. The 63 independent tests passed. The reviewer reproduced 61,316 references, 13,573 matching shared arcs and 816 junctions. Of these junctions 814 have three IDs and two have four. Carry ten Eighteen Kingdoms joins to B08. No new map capture was needed for this unchanged geometry. See [frontiers](frontiers.md).

B08 BCE East Asia 9bf575bc /root/b08east_review approved transfer of unresolved island attributions with zero credit and passage to B09. The reviewer ran 128 independent tests and reproduced the change from 138.53 m² to zero in view 12. Only Xia changed. No positive overlap among 2,547 candidates. All 72,504 island states matched. Nine saved images and pick records were checked without independent live capture. The six CE warnings remain. See [review](islands.md).

B09 BCE East Asia 4928bad1 /root/b09east_review approved transfer to Southeast Asia B06. The reviewer verified 16,791 JPEGs, 1,127 component rows, 2,116 year and theory references and 9,716 exposures. Separate Three.js projection of 690,631 points missed none. 74 independent tests passed. The reviewer inspected saved originals including 42/9, 76/20 and 85/43 without recapture. Carry stroke contrast to B11 and central Vietnam in 76/20 and 85/43 to the Southeast Asia investigation. Earlier holds remain at zero credit. See [manifest](views.sha256).

B06 BCE Southeast Asia c1ce20b7 /root/b06sea_review approved transfer of the 2,678 precision holds at zero credit to B07. 25 independent tests, 4,604,110 reverse checks, no duplicate and 543 exposures. Saved views 76/20, 85/43 and 84/39 inspected. No live recapture. Carry 288 H2 references to B08 and B12. Keep 396 Âu Lạc and 156 NDelta chronology conflicts and the 179 BCE transition in view 77. [Manifest](sea-coast.sha256).

B07 BCE Southeast Asia cea4cf05 /root/b07sea_review approved transfer to B08 with zero credit for 1,798 precision holds. 15 independent tests, both long-line variants and 64 turns reproduced. Checked saved 76/20, 85/43 and 86/38 without recapture. Hainan and Âu Lạc chronology conflicts remain. [Manifest](sea-frontiers.sha256).

B08 BCE Southeast Asia e63ed151 /root/b08sea_review approved hold transfer to B09. 14 independent tests, all 102,820 island states and the 28 South Asia conflicts reproduced. Views 93/5, 94/5 and 84/9 inspected without recapture. Hainan remains unresolved in 23 states. Recheck the 28 conflicts in South Asia and B10. [Manifest](sea-islands.sha256).

B09 BCE Southeast Asia 7968b9eb /root/b09sea_review approved transfer to South Asia B06. 38 independent tests, 3,200 JPEGs, 334 temporal entries, 209 components and 543 exposures verified. Independent projection of 172,270 points missed none. Eight cases and 61/5, 89/2 and 105/11 inspected without live recapture. Keep all holds at zero credit. Recheck 28 remote overlaps, nearby gaps and steps in South Asia and B10. [Manifest](sea-views.sha256).

### Southern India BCE display change · regression review

- B06 Southeast Asia reapproved by sea_delta after 25 tests. Two Maurya geometry signatures changed. The states, regional observations and research disposition were unchanged.
- B07 Southeast Asia reapproved by sea_delta after 5 tests. The prior summary and boundary ledger matched byte for byte.
- B08 Southeast Asia reapproved by sea_island_delta after 10 tests. All 102,820 island decisions retained. All 28 overlap transfers resolved on display only. Component indices changed for Maurya. Compare actual camera coordinates.
- B09 Southeast Asia reapproved by sea_view_delta after 26 tests and independent comparison. [Replay](south-replay.md) covers 3,207 unique earlier targets and 130 additional cameras. Carry five legacy timing differences to B11.

### B06 South Asia BCE · 2026-12-17 11:28 KST

b06south_review — **B06 기원전 남아시아 feee27b5 이월 승인.** 독립 테스트 21건 통과. 42개 정치체의 경계 참조 30,403건이 조사 키 93개에 연결됐고, 해안 역검사 771,786건에서 중첩은 0건입니다. 승인된 표시 수정 3건은 미리보기와 일치합니다. 역사적 귀속과 경계 정밀도는 미확정으로 유지하며 완료 실적은 0건입니다. B07 진행을 승인합니다. B09에서 노출 구간 4,244건을 확인해야 합니다.

### B07 South Asia BCE · 2026-12-17 11:31 KST

b07south_review — **B07 기원전 남아시아 07d98312 이월 승인. B08 진행을 승인합니다.** 독립 테스트 6건 통과. 경계 참조 30,403건을 원장과 대조했고, 공유 구간 3,417쌍의 역방향 좌표와 접점 50건이 모두 일치했습니다. 육지·혼합 구간 27,011건의 정밀도는 보류하며 해상 구간 3,392건은 B06에 남깁니다. 역사적 경계 복원 실적은 0건입니다.

### B08 South Asia BCE · 2026-12-17 11:35 KST

b08south_review — **B08 기원전 남아시아 54e6cb63 이월 승인. B09 진행을 승인합니다.** 독립 테스트 11건 통과. 섬 173개의 관측 18,338건과 표시 구성요소 1,164건을 대조했습니다. 26~28번 상태를 포함한 원본 행 34건 모두 구성원 연결을 확인했습니다. 부분 채움 499건과 전체 채움 282건의 역사적 귀속은 미확정으로 유지합니다. B09에서 80번 상태의 최소 구성요소와 기존 노출 구간을 확인하세요.

### B09 South Asia BCE · 2026-12-17 11:42 KST

b09south_review — **B09 기원전 남아시아 d0bff08a 이월 승인. 다음 묶음 진행을 승인합니다.** 독립 테스트 33건 통과. 21,987장 전부 해시가 일치했고, 구성요소 1,164건과 해안 노출 4,244건의 촬영을 확인했습니다. 최소 구성요소가 확대·좌우 회전 화면에 유지됩니다. 체라 인접 공백과 계단형 경계, 기존 역사적 귀속·정밀도 보류 및 후대 경고 6건은 미해결로 유지합니다.

### B06 Central and North Asia BCE · 2026-12-17 11:45 KST

b06central_review — **B06 기원전 중앙·북아시아 51068908 이월 승인. B07 진행을 승인합니다.** 독립 테스트 22건 통과. 원본과 대조해 경도 180°의 폐합선 9개만 제외하고 실제 해안선 12,217개를 유지했음을 확인했습니다. 22개 정치체의 경계 참조 21,454건은 조사 키 35개와 일치합니다. 역사적 귀속은 보류하며 복원 실적은 0건입니다. B09에서 노출 구간 493건을 확인하고 서아시아에서 4,98,79 구간을 재검토하세요.

### B07 Central and North Asia BCE · 2026-12-17 11:47 KST

b07central_review — **B07 기원전 중앙·북아시아 cf93d6c3 이월 승인. B08 진행을 승인합니다.** 독립 테스트 7건 통과. 22개 정치체의 경계 참조 21,454건과 공유 경계 2,935쌍을 원장과 대조했습니다. 육지·혼합 구간 21,437건은 정밀도 보류, 해상 17건은 B06에 남깁니다. 역사적 복원 실적은 0건입니다.

central_regression · 2026-12-17 11:51 KST. B06 reapproved on 027a5e7f. Only nine signatures differed. B07 reapproved for 21,454 uses and 2,935 pairs after 30 independent tests.

### B08 Central and North Asia BCE · 2026-12-17 11:52 KST

b08central_review — **B08 기원전 중앙·북아시아 54e71aeb 이월 승인. B09 진행을 승인합니다.** 독립 테스트 12건 통과. 원본 접점 12개의 적용 40건을 확인했고, 최종 표시에서 겹침 10건 모두 해소됐습니다. 섬 관측 16,006건은 변경되지 않았습니다. 카스피해 부분 채움 16건의 귀속은 보류합니다. B09에서 세 접점군과 최소 구성요소를 확인하세요.

### B09 Central and North Asia BCE · 2026-12-17 11:57 KST

b09central_review — **B09 기원전 중앙·북아시아 f1bd58b6 이월 승인. 서아시아 B06 진행을 승인합니다.** 독립 테스트 23건 통과. 11,413장 전부 해시가 일치했고 1,052개 구성요소와 노출 구간 493건을 대조했습니다. 남아시아 89개 위치의 전후 비교에서 기준을 넘는 차이는 없었습니다. 타발·우라르투 색상 대비는 B11, 아조우해·크림반도 공백은 유럽 조사로 이월합니다. 기존 귀속·정밀도 보류와 후대 경고 6건을 유지합니다.

### B06 West Asia BCE · 2026-12-17

b06west_review — **B06 기원전 서아시아 8bec7bb3 이월 승인.** 80개 ID와 204개 키 및 해시 대조. 독립 검사 6건 통과. 원본 접점 7회 복원, 승인 세 건 합집합 불변. 카스피해 양쪽의 측정값이 일치했다. 457행 연대 및 기존 경고를 보류하고 타발 주변과 중앙아시아 23·24 상태, 노출 창 16,983건을 재검사한다.

### B07 West Asia BCE · 2026-12-17

b07west_review — **B07 기원전 서아시아 4aed5bc9 이월 승인.** 독립 테스트 8건 통과. 참조 89,492개 및 접점 794건을 확인했다. 상태 79 공유선 1570을 별도 검사했고 메디아 정복 시기 구분은 보류했다.

### B08 West Asia BCE · draft review · 2026-12-17

b08west_review — **B08 서아시아 초안 5d4a1275 사전검증 통과. B09 진행 승인 보류.** 353개 섬 37,418건, 구성요소 5,347개 및 가려진 39개 행 대조. 키프로스 상태 21과 케슘 상태 29 독립 측정 일치. 두바이 시대 불일치 후보 189건 보류. 크림반도 25개 상태에서 초안의 겹침과 합집합 변화가 0이다. 공개 경로는 여전히 실패한다. 승인 뒤 공개 경로 전환, B06 영향 범위와 남아시아 동시 적용, B08 전수 검사와 배포용 화면 재검사 후 재심한다.

[Draft manifest](pre-west/crimea-preview.sha256) · [preview](crimea-cuts.png). Implementer checked the development preview in 350, 271 and 225 BCE at 45.165 N 33.55 E, altitude 0.08. The centre selected Greek cities, colonies and cities respectively. Twelve pixels north selected Scythians. All six panels showed uncertainty. Rotation at 225 BCE retained the existing neutral triangle and coastal gaps, pending European evidence. No production promotion.

### B08 West Asia BCE · 2026-12-17

b08west_review — **B08 기원전 서아시아 95c2e4a7 이월 승인.** 승인 플래그 세 건과 B06·B07 원장 확인. 25개 상태의 양 끝과 중간 연도에서 겹침 0건. 구성요소 원장 유지. 타발·크림반도와 중앙아시아 회귀 화면은 B09에서 재검사한다.

### B09 West Asia BCE · 2026-12-17

b09west_review — **B09 기원전 서아시아 eb2799fe 이월 승인.** 독립 테스트 23건 통과. 전체 해시, 구성요소 5,347개와 노출 창 16,983건 확인. 중앙북아시아 3,015개 회귀 카메라에서 9장이 각각 한 픽셀 차이. 유럽 B06 진행 승인.

### Roman island regression · 2026-12-17

rome_prior_review — **기존 기원전 5개 지역 B06~B09 이월 승인.** 213060b7 대조 보고서의 2,009쌍 검토. 바르셀로나 상태 90·92의 한 픽셀씩은 JPEG 엄격 비교 실패로 남긴다. 추가 PNG 검사에서 채널별 최대 차이는 39/38/33이었다. B11에서 다시 확인한다.

### B06 Europe BCE · 2026-12-17

b06europe_review — **B06 기원전 유럽 673c4305 이월 승인.** 40개 ID와 조사 항목 96개 대조. 독립 검사 120건과 단위 테스트 3건 통과. 사르데냐 42건은 B09, 바르셀로나 두 건은 B11 재검사. 기원전 1년 로마 제국 패널의 원본 종료 연도 0 표기도 B11 확인 대상으로 기록한다.

### B07 Europe BCE · 2026-12-17

b07europe_review — **B07 기원전 유럽 91bd2f76 이월 승인.** 40개 ID, 96개 조사 항목, 참조 66,344개 일치. 역방향 대조 및 테스트 9건 통과. 긴 직선 1,592건과 계단형 5,455건은 정밀 복원 미완료.

### Elba and Balearic regression · 2026-12-17

elba_prior_review — **기존 5개 지역 B06~B09, 기원전 유럽 B06 3a622423·B07 ee0d07d9 재검토 이월 승인.** 독립 검사 11건, 화면 대조 2,342쌍 확인. 바르셀로나 JPEG 두 건은 B11에 유지. 이베리아 해안 공백 보류.

### B08 Europe BCE · 2026-12-17

b08europe_review — **B08 기원전 유럽 9318e5ca 이월 승인.** 독립 테스트 11건, 본섬 검사 210건 통과. 승인한 90건만 변경, 5,665쌍에서 겹침 없음. 사르데냐 42건과 마요르카 23건 B09 재검사.

### B09 Europe BCE · 2026-12-17

b09europe_review — **B09 기원전 유럽 d785d668 이월 승인.** 독립 테스트 18건, 화면 해시 전수 및 1,516개 연도·학설 항목, 4,726개 구성요소 확인. 무손실 차이 21건 B11 재검사.

### B06 Africa BCE draft · 2026-12-17

africa_draft_review — **보류 사유와 초안 48386b78의 기술적 준비 승인.** 37개 ID, 108개 검토 항목, 30,617개 사용 및 102개 관측 파일 대조. 기본 적용 0건, 미리보기 59건. 단계 이월은 별도 심사.

사용자가 [미리보기](pre-africa/preview.png) 확인 후 ptolemaic-cyprus-bce, republic-crete-bce, republic-cyprus-bce, empire-crete-bce, empire-cyprus-bce 다섯 건 모두 표시 수정 승인. [초안](pre-africa/draft.json)에서 reviewed 필드만 변경.

### Eastern Mediterranean · earlier B09 cameras · 2026-12-17

eastern_camera_review — **최신 B09 회귀 보고서 572ddde5 최종 승인.** 14,718쌍과 확대 조건 설정 107쌍의 해시, 2,458쌍의 변경 범위 확인. 이전 촬영과 달랐던 45개 픽셀은 이번 전후 RGB가 같아 B11 이월 승인. [검사 방법과 기록](eastern-regression.md).

### Eastern Mediterranean · earlier B06–B08 · 2026-12-17

eastern_prior_review — **서아시아·유럽 B06, B07, B08 회귀 각각 승인.** [a3d433a3](eastern-regression.sha256) 대조. 두 지역에서 각각 52개 상태 변경, 내륙 원장 동일. 서아시아 구성요소 59건과 유럽 38건 확인. 서아시아 59건 본섬 면적 초과 최대 0.000331 km²는 허용치 0.001 km² 이내로 아프리카 B09에서 재확인 예정.

### B06 Africa BCE · 2026-12-17

b06africa_review — **B06 기원전 아프리카 f5e0f74c 이월 승인.** [적용 검사](africa-production.md) 59건 통과. 37개 ID와 108개 조사 항목 대조. 해안 노출 7,939건 보류, 서아시아 면적 차이 B09 재확인.

### B07 Africa BCE · 2026-12-17

b07africa_review — **B07 기원전 아프리카 135db936 이월 승인.** 44개 조합의 공유 구간 좌표 역방향 일치. 해상 2,280건 B06 유지. 독립 테스트 8건 통과.

### Malta · earlier gates · 2026-12-17

사용자가 [미리보기](pre-malta/preview.png) 확인 후 republic-malta-bce, empire-malta-bce 두 건 모두 표시 수정 승인. malta_prior_review — **아프리카 B06·B07, 유럽 B06~B09 및 타 지역 회귀 승인.** [b3cac9e5](malta.sha256) 대조. 두 지역 38개 상태, 내륙 원장 동일, 화면 3,835쌍 해시 확인. 차이 13쌍의 최대 채널 차이 35.

### Gozo · earlier gates · 2026-12-17

사용자가 [미리보기](pre-gozo/preview.png) 확인 후 republic-gozo-bce, empire-gozo-bce 두 건 모두 표시 수정 승인. gozo_prior_review — **아프리카 B06·B07, 서아시아·유럽 B06~B09 및 타 지역 회귀 승인.** [3c391caf](gozo.sha256) 확인. 서아시아 몰타 면적 갱신 26건과 고조섬 추가 26건을 대조함. 고조섬 228쌍과 기존 화면 3,835쌍을 독립 재검사함.

### B08 Africa BCE · 2026-12-17

b08africa_review — **B08 기원전 아프리카 d178ab68 이월 승인.** [고조섬 추가](gozo.md) 후 4,000개 구성요소와 4,935쌍 대조. 겹침과 원격 이관 0건. 독립 테스트 14건과 도형 검사 135건 통과.

### B09 Africa BCE · 2026-12-17

b09africa_review — **B09 기원전 아프리카 55c8e351 이월 승인.** 37개 ID, 4,000개 구성요소, 3,016개 연도·학설과 촬영 해시 전수 대조. 135건 면적 재검사 통과. 북미·카리브 진입 승인.

### B06 North America and Caribbean BCE · 2026-12-17

b06america_review — **B06 기원전 북미·카리브 079f6a92 이월 승인.** 기원전 북미·카리브 4개 ID·7개 조사 항목 대조. 대륙 분할 테스트 통과.

### B07 North America and Caribbean BCE · 2026-12-17

b07america_review — **B07 기원전 북미·카리브 0ef7fdcf 이월 승인.** 긴 선분 5개의 반복 200건과 공유 경계 0건 확인. 독립 테스트 8건 통과.

### B08 North America and Caribbean BCE · 2026-12-17

b08america_review — **B08 기원전 북미·카리브 cff0bfcf 이월 승인.** 106개 상태 × 1,540개 섬의 관측에 누락·중복 없음. 마야 4개 섬과 사포텍 분리 영토 20건의 귀속은 보류. 빈 관측은 정착지 부재를 뜻하지 않음. B09 진입 승인.

### B09 North America and Caribbean BCE · 2026-12-17

b09america_review — **B09 기원전 북미·카리브 e22b8dcb 이월 승인.** 4개 세력 165개 구성요소, 79개 상태, 연도·학설 참조 666건과 화면 해시·크기·촬영 범위 독립 대조. 표본 해안 공백과 각진 경계 유지. 표시 변경 없음. 다음 묶음 진입 승인.

### B06 south-america BCE · 2026-12-17

sa06_review — **fb91e55e 승인.** 원본 1,047행과 106개 상태를 독립 대조. 상세 해안 351개 구성요소 33,380개 선분에 배정된 영토 없음. 자료 공백 이월 및 B07 진입 승인.

### B07 south-america BCE · 2026-12-17

sa07_review — **e0244f35 승인.** 106개 상태 경계 참조 306,011건 대조. 남미 내륙 경계·접점 0건. 자료 공백 이월 및 B08 진입 승인.

### B08 south-america BCE · 2026-12-17

sa08_review — **8d148e5f 승인.** 배포용 데이터 106개 상태 8,607개 구성요소 양 끝 해시 일치. 남미 육지 구성요소 351개 배정 없음. 기존 경고 6건 유지. B09 진입 승인.

### B09 south-america BCE · 2026-12-17

sa09_review — **765b4d37 승인.** 106개 상태와 연도·학설 3,016건 대조. 촬영 대상 0건. 영토 자료 공백 이월 및 다음 묶음 진입 승인.

### B06 oceania-pacific BCE · 2026-12-17

oc06_review — **079f221f 승인.** 원본 1,047행 106개 상태, 육지 구성요소 874개 해안 선분 34,951개 무배정. 자료 공백 이월 및 B07 진입 승인.

### B07 oceania-pacific BCE · 2026-12-17

oc07_review — **0502a40a 승인.** 106개 상태 경계 참조 306,011건과 양 끝 대조. 내륙 경계와 접점 없음. B08 진입 승인.

### B08 oceania-pacific BCE · 2026-12-17

oc08_review — **ea3ee2dd 승인.** 표시 상태 106개와 구성요소 8,607개 재현. 육지 구성요소 874개에 영토 무배정. B09 진입 승인.

### B09 oceania-pacific BCE · 2026-12-17

oc09_review — **2e99b6fa 승인.** 106개 상태와 연도·학설 3,016건 및 경계 선분 262,667개 대조. 촬영 대상 없음. 다음 묶음 진입 승인.

### B06 polar-remote BCE · 2026-12-17

pr06_review — **2321e4a2 승인.** 1,047행 106개 상태 재현. 531개 육지 구성요소 해안 74,074개 무배정. B07 진입 승인.

### B07 polar-remote BCE · 2026-12-17

pr07_review — **8f59e476 승인.** 106개 상태 선분 262,667개와 참조 306,011건 대조. 내륙 경계·접점 없음. B08 진입 승인.

### B08 polar-remote BCE · 2026-12-17

pr08_review — **d30910f6 승인.** 배포용 106개 상태와 8,607개 구성요소 양 끝 연도 재현. 육지 531개에 영토 무배정. 기존 경고 6건 유지. B09 진입 승인.

### B09 polar-remote BCE · 2026-12-17

pr09_review — **54e510ac 승인.** 106개 상태 3,016개 연도·학설 조합 및 선분 262,667개 대조. 촬영 대상 없음. 서기 1~499년 동아시아 B06 진입 승인.

### B06 East Asia 1–499 CE · draft only · 2026-12-17

[Evidence](east-ce-coast.md). ce1_draft_review independently reproduced 72 Zhoushan and 48 Lantau appearances. ce1_tamna_review independently confirmed the combined technical preview including 53 Jeju appearances, no new overlaps or self-crossings, 173 preview applications and zero in normal mode. Checked dev selections at altitude 0.08 on Zhoushan (1), Jeju (263) and Lantau (283), with rotation and source links. The preview approvals do not close B06. User decisions and post-decision checks pending.

### B06 East Asia 1–499 CE · 2026-12-17

ce1_b06_review — **f9a1b76d 이월 승인.** 원본 40개 세력 82개 상태 독립 대조. 사용자 승인 10건 173개 적용 사례만 변경, 나머지 78,875개 측정 일치. 란타우 수치 플래그 48건은 최대 폭 0. 기존 경고 6건과 미확정 귀속 유지. B07 진입 승인.

### B07 East Asia 1–499 CE · 2026-12-17

ce1_b07_review — **dd0c297e 이월 승인.** 40개 세력 참조 73,182건 대조. 124개 조합과 462개 접점 재현, 해상 7,961건 B06 유지. 외부 사료 표본 확인. B08 진입 승인.

### B06 East Asia 1–499 CE · reopened · 2026-12-17

ce_mask_review — **표시 코드 승인.** 478~501년 대조. 479~500년에만 두 세력의 영역이 달라지며, 기존 완충 지대 차감과 일치. 500년은 다음 묶음에서도 재확인.

ce1_reopen06 — **[ed8ea324](east-ce-theory.sha256) 이월 승인.** [진도 등 해안 재측정](east-ce-theory.md) 79,048건 중 87건이 같은 시기 기본 학설과 일치하도록 복구됨. 노출 15,119건. 기간별 노출 길이 증가 6곳과 섬 5673 부분 채움 보류. 북쪽 경계 굵기 B11 재확인. B07 재진입 승인.

### B07 East Asia 1–499 CE · reopened · 2026-12-17

ce1_reopen07 — **[400f39d0](east-ce-reopen07.sha256) 재승인.** 479~500년 매년 학설 왕복 전환. 북위 38도 이북 경계 좌표·방향 유지. 기존 근거표와 내륙 정밀도 보류 65,221건 유지. B08 재진입 승인.

### B08 East Asia 1–499 CE · partial review · 2026-12-17

dongshan_draft_review — [둥산섬 미리보기](dongshan.png)와 [미승인 6건](pre-dongshan/draft.json) 검토. 신뢰도 1 표시 수정으로 개별 사용자 승인 요청 권고. 72개 적용 사례 점검, 배포 빌드 제외. 사용자 승인 대기.

ce1_island_holds — **[자료 부족 보류 이월 승인](east-ce-islands.md).** 684개 섬 56,088건 대조. 강화도 2건, 여수 인근 57건의 실제 겹침 0㎢. 둥산섬 6건과 B08 최종 승인, B09 진입은 제외.

### B06 East Asia 1–499 CE · Dongshan · 2026-12-17

dong06 — **[ada03fba](east-ce-dongshan.sha256) 재승인.** 미리보기 후 사용자 승인 6건 반영. 79,048건 중 둥산섬 72건 변경, 인접 본토 72건 수치 차이 최대 1.49×10⁻¹², 그 외 일치. 본토 침범과 원본 손실 0. [기존 미채움과 근거 경고 유지](east-ce-dongshan.md). B07 진입 승인.

### B07 East Asia 1–499 CE · Dongshan · 2026-12-17

dong07 — **[c7d09331](east-ce-dong07.sha256) 재승인.** 40개 세력·82개 상태의 73,182개 참조와 공유 경계 14,072쌍 대조. 내륙 정밀도 65,221건과 해상 7,961건 보류 유지. B08 진입 승인.

### B08 East Asia 1–499 CE · 2026-12-17

ce1_b08_review — **187a76dd 이월 승인.** 12번째 묶음의 세력 40개 영토 1,114개, 684개 섬과 학설 왕복 확인. 실제 겹침 0. B09 진입 승인.

### B09 East Asia 1–499 CE · 2026-12-17

ce1_b09_review — **886a39fb 이월 승인.** 82개 상태 499개 연도 JPEG 28,875장, PNG 1,486장 대조. 둥산·제주·한강·북쪽 접경 표본 확인. 동남아시아 B06 진입 승인.

### B06 Southeast Asia 1–499 CE · 2026-12-17

sea1_b06_review — **f395760c 이월 승인.** 82개 상태 12개 세력 20,564개 참조 확인. 하이난 실효 지배 범위와 쯩 자매 연대 충돌 유지. B07 진입 승인.

### B07 Southeast Asia 1–499 CE · 2026-12-17

sea1_b07_review — **415c38a2 이월 승인.** 양측 근거·방향, 6개 조합과 진단 9개 확인. B08 진입 승인.

### B06 Southeast Asia 1–499 CE · Gupta recheck

sea_gupta06 — **4824fc73 이월 승인.** 사용자 승인 두 건을 반영했다. 62,487개 결과 중 72개 변경, 두 구역 중복 0. 원본 공백 7곳과 자바 범위, 기존 경고 6건을 유지한다. 이전 f395760c는 pre-sea-ce에 보존했다.

### B07 Southeast Asia 1–499 CE · Gupta recheck

sea_gupta07 — **ec91df22 이월 승인.** 660쌍의 양방향 일치 확인. 415c38a2 경계·근거 파일 동일. 원본 공백 7곳과 정밀도 미확정 15,275건은 유지한다.

### B08 Southeast Asia 1–499 CE · 2026-12-17

sea1_b08_review — **687827c2 이월 승인.** 겹침 191건 해소. 970개 구성요소와 479·480·490년 학설 전환 확인. 기존 경고 6건 유지.

### B09 Southeast Asia 1–499 CE · 2026-12-17

sea1_b09_review — **0b105fab 이월 승인.** 499년·12개 국가·758개 영역과 무손실 176장 검증. 70개 차이는 경계선에서 0.864픽셀 이내. 인도 해안은 남아시아에서 검토.

### B06 South Asia 1–499 CE · 2026-12-17

sa1_b06_review — **96051a7f 이월 승인.** 25개 ID, 82개 상태, 승인 4건 확인. 75번 창의 0.000079㎢ 차감 잔차는 직접 교차 0. 기존 경고 6건 유지.

### B07 South Asia 1–499 CE · 2026-12-17

sa1_b07_review — **75147e39 이월 승인.** 43개 유형과 진단 196건 대조. 동서 쿠샨 분리 추적. 남단 240.40㎢ 공백은 서쪽 끝과 유효 기간 미상으로 보류.

### B06 South Asia 1–499 CE recheck · 2026-12-17

lanka06 — **c7ef37df 이월 승인.** After explicit user approval, only the main island window changed across 49 observations. State-window exposures fell from 6,699 to 6,617. Counting each affected owner gives 7,063 to 6,981. The production globe was checked at maximum zoom and rotated in 1, 78 and 499. All 738 tests passed. The bundle contains 49 approved rules and zero drafts. Keep the six evidence warnings.

### B07 South Asia 1–499 CE recheck · 2026-12-17

lanka07 — **fc17c397 이월 승인.** The 8,391 pairs and 38,726 holds are unchanged. Corrected the coastal count and separated the island holds. All 13 focused tests passed.

### B08 South Asia 1–499 CE · 2026-12-17

sa1_b08_review — **b2c03563 이월 승인.** Only component 3890 changed across 82 states. All 2,444 candidate pairs passed. Keep both Kushan rows in B09.

### B09 South Asia 1–499 CE · 2026-12-17

sa1_b09_review — **59c16f9a 이월 승인.** All 29,706 image hashes matched. All 245 lossless exceptions lie within 0.881 pixel of an outline. Independent Kushan highlighting passed. Carry stroke intensity, six evidence warnings and existing holds.

### B06 Central and North Asia 1–499 CE · 2026-12-17

cn1_b06_review — **5289ff2d 이월 승인.** Five IDs reach Caspian windows. Retain 2,353 exposure references and inspect 4,99,81 at maximum zoom.

### B06 Central and North Asia replay · 2026-12-17

yan06 — **a9996356 이월 승인.** All 12 hashes verified and 24 tests passed. Only v156–165 signatures, digests and ledger hash changed. Preserve all 2,353 holds and the Caspian maximum zoom check at 4,99,81.

### B07 Central and North Asia 1–499 CE · 2026-12-17

cn1_b07_review — **93251eb9 이월 승인.** All 17 hashes verified. The approved omission applies to six rows only. Preserve 36,635 source diagnostics and six prior warnings.

### B06 Central and North Asia replay · 2026-12-17

hun06 — **05cb3b20 이월 승인.** Only v174 signature changed. 79 observations, ledger and CSV identical, 26 tests passed.

### B07 Central and North Asia replay · 2026-12-17

hun07 — **9d636c3d 이월 승인.** All 14 new ring edges are in Europe. Both reports and state ledger match. Thirteen tests passed.

### B08 Central and North Asia 1–499 CE · 2026-12-17

cn1_b08_review — **de8341e8 이월 승인.** All 3,857 pairs clear. Preserve 13 eastern Later Yan components. Inspect the 451 palette collision and picking.

### B09 Central and North Asia 1–499 CE · 2026-12-17

cn1_b09_review — **ea1058a7 이월 승인.** All frame hashes verified across 499 years. Retain Caspian holds and B11 palette and stroke checks.

### B06 West Asia 1–499 CE · 2026-12-17 · pending

med_preview_review approved presentation after checking 164 rows, the four excluded drafts, 758 passing tests and 11 focused tests. westce_hold_review independently approved the baseline evidence holds after checking all 70 observations, 31 IDs and 26 focused tests. [Checkpoint b286cc42](west-ce-preview.sha256) includes separate participation intervals and the European follow-up for component 907. Await user decision on the four main-island rules and a new B06 review. No B07 authorization.

### B06 West Asia 1–499 CE · 2026-12-17

wa1_b06_review — **fd2f4422 이월 승인.** Verified all four user approvals against the draft and reproduced full coverage of 169 local edges in 82 states. Seven unrelated islands changed only in floating point area. Retain the Gothia label conflict and 20,618 exposures. The suite passed 760 tests with six existing evidence warnings. Browser results were reported by the implementer.

### B07 West Asia 1–499 CE · 2026-12-17

wa1_b07_review — **21871a72 이월 승인.** Checked all 31 IDs and 82 states, shared coordinates and the evidence ledger for 79 long and nine stepped segments. Confirmed 13 passing tests. Carry the detached Aksum quadrilateral to B08 and B09. Keep the Gothia conflict and precision holds unresolved.

### B08 West Asia 1–499 CE · interim reviews · 2026-12-17

aegean_preview_review — **1c98795a 미리보기 제시 승인.** Checked 410 records, 164 unchanged adjacent-island intersections and exclusion of all ten drafts from the production build. Present the limits of nominal imperial display, especially late Ikaria. [Comparison and evidence](west-ce-aegean.md).

wa1_island_holds — **보류 사유 이월 승인.** Verified 28,946 records, 33 touched and 320 untouched components and the detached Aksum component in all 82 states. Confirmed 31 passing tests. [Evidence holds](west-ce-islands.md). Both reviews precede the user decision and final B08 gate.

### B08 West Asia 1–499 CE · 2026-12-17

wa1_b08_review — **e55d4ee5 이월 승인.** Reproduced exactly 410 changed island observations and 28,536 unchanged. All 489 edges covered for seven islands. Frontier evidence unchanged after rerun. Tests passed 760, 13 and 31 checks. Inspect Aksum and adjacent islets in B09. Preserve 20,208 exposure records and six evidence warnings.

### B09 West Asia 1–499 CE · 2026-12-17

wa1_b09_review — **96a637e8 이월 승인.** Independently checked names and hashes for all 71,278 captures and reviewed island and Aksum samples. No missing or mismatched frames. Retain 20,208 coastal observations, 63,874 inland references and six evidence warnings. Approved progression to Europe.

### B06 Europe 1–499 CE · interim reviews · 2026-12-17

eu1_italian_preview — **[afa2a59e](europe-ce-preview.sha256) 미리보기 제시 승인.** Checked the twelve island drafts against 384 state records. The build excluded all drafts. Confirmed 772 passing tests. Elba is confidence 1 and 438 is the end of this comparison.

eu1_coast_holds — **[6c1675de](europe-ce-baseline.sha256) 기준선 및 보류 사유 승인.** Verified 36 IDs and 82 states, 30,208 exposure records and zero overlapping edges. Retain the Soissons, Gothia and island issues. The [mainland diagnostic](europe-ce-mainland.md) records failed trial intersections. No approval for B07 at this point.

### B06 Europe 1–499 CE · island release check and mainland preview · 2026-12-18

The user approved all twelve [western island rules](europe-ce-italian.md). The local production build reproduced the preview image and table. The [intermediate ledger](pre-peninsula/1-europe.json) records 29,824 exposed windows across states, down from 30,208. Run `node scripts/boundaries/italian-audit.mjs` to check all 384 repairs, other edges and unchanged observations from 439. Sample browser inspections include Sicily in 1, 439 and 441, Sardinia in 394, Corsica in 395 and the Balearics and Elba in 438. Later gaps remain open.

eu1_peninsula_preview — **[88efb07d](europe-ce-peninsula.sha256) 미리보기 제시 승인.** Verified both draft rules, 75 states, area table and production exclusion. The region ends in 499 inclusive (500 is the exclusive limit). Grey includes competing claims. This review only authorizes presentation.

eu1_islands_release — **[aa6bc8a5](europe-ce-italian-release.sha256) 본섬 12건 반영 승인.** Independently reproduced 384 repairs and zero overlapping edges. All 18 states from 439 through 499 match the baseline. Menorca also passed a separate browser selection and rotation check at 438, with the original outline in 439. Mainland rules and the regional gate remain separate.

eu1_transition_review — **[3e54fc20](europe-ce-transition.md) 이탈리아 자료 공백 이월 승인.** Independent raw polygon inspection and script check found no intersection in 476–489 and only 4,561 km² in 490–499. Keep unresolved and revisit the 499/500 seam at B10.

### B06 Europe 1–499 CE · 2026-12-18

eu1_b06_review — **540aa0be 이월 승인.** Verified 36 IDs, 82 states, 98,840 references and 18 passing tests. Zero overlapping edges. Direct Sicily area agrees across the clipping discrepancy. Retain all 26,131 flags and recheck succession at B10. Approved B07.

### B07 Europe 1–499 CE · 2026-12-18

eu1_b07_review — **614db4ea 이월 승인.** Verified orientation for 7,455 pairs across 82 states and 36 IDs. All 22 tests passed. Retain 85,233 precision holds, row 1455 identity conflict and 21 shared contacts per eastern row 1775 state for B08.

### B08 Europe 1–499 CE · interim review · 2026-12-18

eu1_burgundy_preview — **[04463fb1](europe-ce-burgundy.sha256) 미리보기 제시 승인.** Rechecked the source intersection, both affected states, unchanged union and unchanged island records. Twenty targeted tests passed and the local production build excluded the draft. This review only authorizes presentation.

eu1_greek_preview — **[88ae81bb](europe-ce-greek.sha256) 미리보기 제시 승인.** Verified single owners and 738 cases over 82 states. Sixteen targeted tests passed. The maximum discrepancy between area calculations was 0.000231 km². All nineteen drafts remained excluded from the build. This review only authorizes presentation.

eu1_island_holds — **[a5ffdcf4](europe-ce-islands-baseline.md) 중간 보류 사유 승인.** Checked the baseline, all 89,954 observations and 36 multi-owner cases across five islands. Keep the 21 shared contacts per eastern Soissons state unresolved. Both proposed sets together matched their separate geometry in each year 443–450. B08 remains open pending user decisions and final review.

### B08 Europe 1–499 CE · 2026-12-18

eu1_b08_review — **a75871ec 이월 승인.** Verified 738 island repairs and exactly two affected Western Roman states. Zero overlapping edges or component conflicts. 794 tests passed. Retain 25,393 coastal flags, 85,233 inland precision holds and six existing warnings. Approved B09.

### B09 Europe 1–499 CE · 2026-12-18

eu1_b09_review — **6b43b4df 이월 승인.** Independently verified all image hashes and 4,048 component links over 82 states. Checked Messina and maximum residual images. Carry 573 high-contrast edge residuals, 25,393 coastal flags, 85,233 inland holds and the 476–499 Italian gap to B10.

### B06 Africa 1–499 CE · draft review · 2026-12-18

af1_draft_review — **[4f6fe237](africa-ce-draft.sha256) 미리보기 제시 및 보류 사유 승인.** Independently checked all 82 states and 27,637 uses. The two [proposals](africa-ce-coast.md) cover 1–394 only. Retain 7,863 exposure flags and disputed later ownership. The 37 Malta edges are in Africa and 16 Gozo edges in Europe. If Gozo is accepted, reopen the European checks before the final B06 decision.

### B06 Africa 1–499 CE · 2026-12-18

af1_b06_review — **7334f86a 이월 승인.** Confirmed both approved rules, European and Asian regressions, 54 affected states and 12,484 PNG hashes. 808 tests passed. Keep prior European holds, later ownership and 7,809 exposure flags unresolved. Approved B07.

### B07 Africa 1–499 CE · 2026-12-18

af1_b07_review — **4f48da2e 이월 승인.** Checked 27,637 uses and 936 paired boundaries. Keep 25,465 precision holds and 2,172 offshore references unresolved. Include the detached quadrilateral in B09 and B10. Nine tests passed. Approved B08.

### B08 Africa 1–499 CE · draft review · 2026-12-18

af1_tunisian_review — **[5b70f3ce](africa-ce-islands-draft.sha256) 미리보기 제시 및 보류 사유 승인.** Checked 162 comparisons of three separate island proposals in 54 states. All remain unreviewed at confidence 1 pending user decisions. Preserve uncertain period limits and modern coastline qualifications. All 815 tests passed. Final B08 requires a separate review after disposition.

### B08 Africa 1–499 CE · 2026-12-18

af1_b08_review — **14aa1d28 이월 승인.** 세 섬 162건 단일 소유, 중복 0건. 4,075쌍 비교. 395년 이후 귀속과 미표시 섬 140개 보류. 제르바 맞은편 본토 공백 B10 재검토.

### B09 Africa 1–499 CE · 2026-12-18

af1_b09_review — **c55bc9f0 이월 승인.** 82개 상태와 국가별 296행, 구성요소 3,149개 대조. 무손실 화면 4,652장 확인. 해안 7,809건, 내륙 25,465건, 미확정 섬과 고립 사각형은 B10 재검토.

### B06 North America and Caribbean 1–499 CE · 2026-12-18

am1_b06_review — **dfd270bf 이월 승인.** 82개 상태 328개 구성요소. 중복 0건, 마야 2,354건과 사포텍 328건은 B10 재검토.

### B07 North America and Caribbean 1–499 CE · 2026-12-18

am1_b07_review — **bcb52ce2 이월 승인.** 장거리 직선 7개 410회 확인. 7,568건 위치 미확정으로 B10 이월.

### B08 North America and Caribbean 1–499 CE · 2026-12-18

am1_b08_review — **9d46acf8 이월 승인.** 물리적 섬 1,540개와 정치 영역 328개 확인. 섬 8곳과 사포텍 고립 지형 B09 확인, B10 재검토.

### B09 North America and Caribbean 1–499 CE · 2026-12-18

am1_b09_review — **1e61b45c 이월 승인.** 국가별 246행과 화면 6,535장 대조. 형상 변경 없음. 해안 2,682건, 내륙 7,568건, 섬과 사포텍 고립 지형 B10 이월.

### B06 south-america 1–499 CE · 2026-12-18

sam1_06_review — **97ae6dd1 자료 공백 이월 승인.** 원본 751행, 499년. 해안선 33,380개 지형 351개 자료 공백.

### B07 south-america 1–499 CE · 2026-12-18

sam1_07_review — **49598569 자료 공백 이월 승인.** 381,781건 전수 대조. 구역 선분·교차점 0건.

### B08 south-america 1–499 CE · 2026-12-18

sam1_08_review — **50b58537 자료 공백 이월 승인.** 출시 빌드 8,652개 구성요소와 지형 351개 대조.

### B09 south-america 1–499 CE · 2026-12-18

sam1_09_review — **281b7fa5 자료 공백 이월 승인.** 연도·학설 520건. 촬영 대상 영토 없음.

### B06 oceania-pacific 1–499 CE · 2026-12-18

oc1_06_review — **20019870 자료 공백 이월 승인.** 지형 874개 해안선 34,951개 미배정.

### B07 oceania-pacific 1–499 CE · 2026-12-18

oc1_07_review — **a05cc2c8 자료 공백 이월 승인.** 참조 381,781건. 선분·교차점 0건.

### B08 oceania-pacific 1–499 CE · 2026-12-18

oc1_08_review — **25662312 자료 공백 이월 승인.** 출시 빌드 구성요소 8,652개 지형 874개 대조.

### B09 oceania-pacific 1–499 CE · 2026-12-18

oc1_09_review — **7b1e6800 자료 공백 이월 승인.** 연도·학설 520건. 촬영 대상 영토 없음.

### B06 polar-remote 1–499 CE · 2026-12-18

pr1_06_review — **a5acac6e 자료 공백 이월 승인.** 지형 531개, 해안선 74,074개 미배정.

### B07 polar-remote 1–499 CE · 2026-12-18

pr1_07_review — **4d8005ff 자료 공백 이월 승인.** 381,781건 대조. 선분·교차점 0건.

### B08 polar-remote 1–499 CE · 2026-12-18

pr1_08_review — **de6d2a3e 자료 공백 이월 승인.** 출시 빌드 8,652개 구성요소와 지형 531개 대조.

### B09 polar-remote 1–499 CE · 2026-12-18

pr1_09_review — **a8d8bcdb 자료 공백 이월 승인.** 연도·학설 520건. 촬영 대상 없음.

### B06 East Asia 500–999 · Zhoushan draft · 2026-12-18

ea2_zhoushan_preview — **d0bcc173 미리보기 제시 승인.** [수정안 8건](zhoushan-medieval.md) 적용 97개 상태와 제외 8개를 대조했다. 사용자 승인 전에는 출시 빌드에서 제외한다. 동아시아 B06 전체 승인은 남아 있다.

### B06 East Asia 500–999 · Zhoushan promotion · 2026-12-18

ea2_zhoushan_release — **[d1521167](zhoushan-medieval-release.md) 반영 승인.** 사용자가 승인한 저우산 8건을 반영했다. 101,220건 중 대상 97건만 바뀌었다. 676년 도형 순번 오류를 수정하고 두 학설을 출시 빌드에서 확인했다. 824건 테스트 통과. 동아시아 B06 전체 검토와 B09 전수 화면 검사는 남아 있다.

### B06 East Asia 500–999 · Jeju preview · 2026-12-18

ea2_jeju_preview — **[a4b1d8a5](jeju-medieval.md) 미리보기 제시 승인.** 89개 상태에서 기존 색상을 유지하며 동서 해안만 보정한다. 통일신라 직접 지배 여부는 미확정이다. 682~747년 16개 상태는 제외하고 사용자 승인 전까지 초안으로 유지한다.

### B06 East Asia 500–999 · Jeju release · 2026-12-18

jeju_gate — **[f8c2162f](jeju-medieval-release.md) 반영 승인.** 사용자 승인 3건을 반영했다. 89건만 변경됐고 101,131건과 682~747년 공백을 유지했다. 테스트 824건 통과. 출시본 미승인 초안 0건.

### B06 East Asia 500–999 · Lantau and Dongshan preview · 2026-12-18

southern_preview — **[d811123f](southern-medieval.md) 미리보기 제시 승인.** 란타우섬 96건과 둥산섬 92건의 적용을 확인했다. 16개 초안은 신뢰도 1이며 출시본에서 제외했다. 661~673년 서쪽 내륙의 기존 중복은 B07 후속 검토 대상으로 남긴다.

### B06 East Asia 500–999 · Lantau and Dongshan release · 2026-12-18

southern_gate — **[ca4c28e4](southern-medieval-release.md) 반영 승인.** 사용자 승인 16건을 반영했다. 대상 188건, 인접 본토 계산 오차 101건, 나머지 100,931건 일치. 826건 통과, 출시본 미승인 초안 0건. 661~673년 기존 내륙 중복은 B07에서 검토한다.

### B06 East Asia 500–999 · Japan partial islands preview · 2026-12-18

japan_preview — **[28f576a4](japan-medieval.md) 미리보기 제시 승인.** 아와지섬 61건, 야시로섬 61건, 규슈 57건을 확인했다. 827건 테스트 통과. 신뢰도 1 초안 6건은 출시본에서 제외했다. 규슈는 723년까지 보류한다. 혼슈 및 시코쿠는 별도 검토한다.

### B06 East Asia 500–999 · zero-fill diagnostic · 2026-12-18

empty_audit — **[전면 공백 보조 진단](pre-japan/whole-windows.md) 승인.** 684개 도형과 105개 상태를 대조해 전 기간 공백 514개, 일부 공백 94개를 확인했다. 시코쿠 6732는 105개 상태 모두 비어 있다. 사료 검토와 변경 승인은 별도로 진행한다.

### B06 East Asia 500–999 · Japan partial islands release · 2026-12-18

japan_gate — **[5bbc4123](japan-medieval-release.md) 반영 승인.** 사용자 승인 6건을 반영했다. 대상 179건, 인접 섬 57건 실제 변경 면적 0㎢, 나머지 100,984건 일치. 827건 통과, 출시본 미승인 초안 0건.

### B06 East Asia 500–999 · missing islands preview · 2026-12-18

archipelago_preview — **[10f3f47b](archipelago-medieval.md) 미리보기 제시 승인.** 61개 상태에서 시코쿠·사도·쓰시마 남북·이키·오키 도고 366건의 추가를 검사했다. 테스트 831건 통과, 신뢰도 1 초안 12건은 출시본에서 제외했다. 쓰시마 남북은 현대 육지 도형의 구분이다.

### B06 East Asia 500–999 · missing island release · 2026-12-18

archipelago_gate — **[0a714f91](archipelago-medieval-release.md) 반영 승인.** 사용자 승인 12건 반영. 366건만 변경되고 100,854건 일치. 831건과 기존 본섬 179건 회귀 검사 통과. 출시본 미승인 초안 0건. [혼슈 니가타 부근 변경](pre-archipelago/honshu-research.md)은 방어 시설 위치 미확정과 후대 하구 변경을 이유로 B06·B07 보류 승인.

### B06 East Asia 500–999 · offshore preview · 2026-12-18

offshore_preview — **[e21fb721](offshore-medieval.md) 미리보기 제시 승인.** 11건의 적용 대상 322건을 검증했다. 신뢰도 1. 아마쿠사 748년부터, 히라도 806년부터 적용한다. 테스트 833건 통과, 출시본에서 초안 11건 제외. 고토 1055·1056은 개별 귀속 근거 부족으로 보류 승인.

### B06 East Asia 500–999 · offshore release · 2026-12-18

offshore_gate — **[08265250](offshore-medieval-release.md) 반영 승인.** 사용자 승인 11건과 미리보기 대조, 322건 변경, 나머지 100,898건 동일. 출시본 승인 159건, 초안 0건. 테스트 833건 통과.

### B06 East Asia 500–999 · Korean coast preview · 2026-12-18

korean_preview — **[f1034f96](korean-medieval.md) 미리보기 제시 승인.** 거제·남해·진도·강화 12건, 140개 적용 사례 확인. 신뢰도 1, 고려의 거제·남해는 추정. 테스트 834건 통과, 출시본에서 초안 12건 제외. 983~993년 및 996~999년은 별도 검토.

### B06 East Asia 500–999 · Korean coast release · 2026-12-18

korean_gate — **[32684ea6](korean-medieval-release.md) 반영 승인.** 미리보기와 사용자 승인 12건 대조. 공백 140건 해소, 인접 섬 70건 실제 변경 면적 0. 테스트 834건 통과, 출시본 초안 0건.

### B06 East Asia 500–999 · Goryeo omitted islands preview · 2026-12-18

goryeo_preview — **[b2386614](goryeo-medieval.md) 미리보기 제시 승인.** 983~993년과 996~999년의 거제·남해·진도·강화 본섬 8건, 신뢰도 1. 본토 변경 없음. 테스트 836건 통과, 출시본에서 초안 8건 제외.

goryeo_preview — **추가 검사 코드 b7e65035 승인.** 같은 섬에 적용된 다른 시기의 표시를 보존하도록 비교 대상 연도 범위를 한정했다. 네 섬 140건 잔여 공백 0. 거제도 35건 독립 재검사 통과.

### Review delegation · 2026-12-18

사용자가 고려 도서 미리보기 이후부터 B12까지 개별 사료 판정을 위임하고 최종 확인만 직접 하기로 했다. 이후의 위임 판정은 사용자의 개별 승인과 구분한다. 단계별 독립 리뷰, 근거와 신뢰도 기록, 출시본 재검사는 유지한다. 머지·배포는 포함하지 않는다.

### B06 East Asia 500–999 · Goryeo release · 2026-12-18

goryeo_gate — **[b557f146](goryeo-medieval-release.md) 반영 승인.** 사용자 위임 판정 8건. 독립 검증에서 12개 적용 사례 반영, 나머지 101,208개 동일. 1000~1009년은 다음 시대 검토 대상으로 이월한다.

### B06 East Asia 500–999 · 2026-12-18

east2_b06_review — **[9aaffd19](east-500-coast.md) 보류 이월 및 B07 진행 승인.** 여덟 묶음 독립 비교, 76개 규칙 1,393건, 설명되지 않은 변경 0건. 783~787년 충밍섬 표본 54.33㎢는 지형 변화로 보류. 부분 공백 20,198건과 전체 미채움 60,986건은 해결 실적 제외.

### B07 East Asia 500–999 · 2026-12-18

east2_b07_review — **[cffddc19](east-500-frontiers.md) 이월 승인.** 원본 136,771건 대조. 당·카르코타 원본 겹침은 남아시아 담당.

### B08 East Asia 500–999 · 2026-12-18

east2_b08_review — **[12a25736](east-500-islands.md) 이월 승인.** 해시 14개와 섬 관측, 접점 전후 및 839건 통과 확인. 경고 6개와 귀속 보류 유지. 해협·회전 화면은 B09에서 검사.

### B09 East Asia 500–999 · 2026-12-18

east2_b09_review — **[3ea5ca77](east-500-views.md) 이월 승인.** 61개 식별자, 2,192개 구성요소, 전후 61,676장 대조. 845건 통과. 고려 3개 상태 268장 차이. 남아시아 37쌍, 근거 경고 6건과 B11 경계 픽셀 이월.

### B06 Southeast Asia 500–999 · 2026-12-18

sea2_b06_review — **[db55af1a](sea-500-coast.md) 이월 승인.** bali_preview ee220108 신뢰도 1 위임 판정 후 27개 국가·105개 상태 및 847건 테스트 통과 확인. 참파·푸난 접점 5건과 1000년 이후 발리 이관.

### B07 Southeast Asia 500–999 · 2026-12-18

sea2_b07_review — **[5997f7f8](sea-500-frontiers.md) 이월 승인.** 105개 상태와 27개 ID, 양방향 대조와 진단 2,700건 검증. 진랍·크메르 및 참파·푸난은 B08에서 재검사.

### B08 Southeast Asia 500–999 · 2026-12-18

sea2_b08_review — **[4cb42c32](sea-500-islands.md) 이월 승인.** funan_preview 33620f5f 위임 판정 후 B06 변경 16개·B07 일치 검증. 851건 통과, 181건 승인·초안 없음. 해안 쐐기 B09 이관.

### B09 Southeast Asia 500–999 · 2026-12-18

sea2_b09_review — **[82e3c37c](sea-500-views.md) 이월 승인.** 105개 상태, 27개 ID, 2,312개 구성요소와 전체 해시 대조. 852건 통과. 참파·푸난 미귀속 구간 보류, 찬드라·팔라 및 1000년 발리 재검사. 212개 픽셀은 경계선에서 0.85px 미만으로 B11에서 재확인.

### South Asia 500–999 · B06 display decisions · 2026-12-18

south2_cut_preview — **[a3459b01](south-500-preview.md) 표시 승격 승인.** 사용자가 위임한 판단에 따라 gupta-kamarupa-500, hephthalite-maitraka-500, habbari-chaulukya-947 세 건을 신뢰도 1로 반영했다. 26개 사례에서 두 영역의 합집합과 작은 구성요소를 유지하고 중복을 제거했다. 실제 귀속은 보류한다. 미리보기에서 500년·534년·960년 경계 양쪽을 선택하고 500년 지도를 회전했다. 드래프트 세 건의 빌드 제외와 적용 전 실패한 테스트 7건의 적용 후 통과를 확인했다. 리뷰 지적에 따라 검사 스크립트에서 사용하지 않는 동남아시아 입력을 제거했다. 미리보기 이미지와 측정값의 해시는 동일하다. B06 전체 승인은 별도다.

### B06 South Asia 500–999 · 2026-12-18

south2_b06_review — **[53892baf](south-500-coast.md) 이월 승인.** 46개 ID와 105개 상태, 7,281개 해안 구간의 검사 및 표시 보정 47건 재검산. 스리랑카 본섬은 B08에서 재검토. 864건과 빌드 통과.

### B07 South Asia 500–999 · 2026-12-18

south2_b07_review — **[6df0fba0](south-500-frontiers.md) 이월 승인.** 46개 ID, 105개 상태와 56,316개 참조 대조. 72개 조합과 진단 그룹 394개 확인. 동아시아 이관 37쌍과 찬드라·팔라 재검사.

### B08 South Asia 500–999 · 2026-12-18

south2_b08_review — **[c9e4176c](south-500-islands.md) 이월 승인.** south2_parts_preview 8cb82013, south2_lanka_preview 446b24f9 별도 승인 후 위임 반영. 173개 섬과 105개 상태, 876건 통과. 990년 이후 스리랑카와 1000~1039년 파라마라 중복 재검토.

### B09 South Asia 500–999 · 2026-12-18

south2_b09_review — **[386ba3cb](south-500-views.md) 이월 승인.** 46개 ID, 105개 상태, 1,347개 표시 사례와 1,867개 구성요소를 대조했다. 화면 55,678장 해시 일치, PNG 10픽셀 중복 채움 제거 독립 역투영 확인, 테스트 877건 통과. 980년 계단형 공백, 해안 노출, 990~1000년 전환과 경계선 대비 B10·B11 이월.

### B06 Central and North Asia 500–999 · 2026-12-18

central2_b06_review — **[28699e15](central-500-coast.md) 이월 승인.** 48개 ID, 105개 상태, 100개 관측 해시 확인. 해안 관련 16개 식별자 이월. 함단 왕조 내륙 귀속 및 1000년 전환 후속 검토.

### B07 Central and North Asia 500–999 · 2026-12-18

central2_b07_review — **[ffc868a3](central-500-frontiers.md) 이월 승인.** 48개 ID와 역방향 경계, 직선·계단 재집계. 함단 왕조 270개 참조 서아시아와 1000년 전환 검사로 이월.

### B08 Central and North Asia 500–999 · 2026-12-18

central2_b08_review — **[3f3edda7](central-500-islands.md) 이월 승인.** 7,559쌍 검사, 충돌 0건. 한반도 학설에 따른 당나라 변동 범위와 21개 테스트 재확인.

### B09 Central and North Asia 500–999 · 2026-12-18

central2_b09_review — **[934ed647](central-500-views.md) 이월 승인.** 48개 ID 105개 상태 2,385개 구성요소 해시 확인. 촬영 누락 없음. 함단 분리·재연결 및 카스피해 공백 이월.

### West Asia 500–999 · seven main islands

west2_levant_review — **[41ff2d0d](west-500-levant.md) 표시 반영 승인.** 사용자 위임에 따라 본섬 11건을 신뢰도 1로 반영한다. 735개 조합 중 657개 적용, 78개 보류. B06 전체 승인은 별도다.

### West Asia 500–999 · Asia Minor

west2_anatolia_review — **[863874bd](west-500-anatolia.md) 표시 반영 승인.** 사용자 위임으로 원본 63개 행의 동로마 본토에 신뢰도 1 수정안 4건 반영. 87개 상태의 해안 공백 24곳씩을 채우고 18개 상태와 동쪽 절단면을 보류한다. B06 전체 승인은 별도다.

### B06 West Asia 500–999 · 2026-12-18

west2_b06_review — **[cd246d68](west-500-coast.md) 이월 승인.** 해안 노출 27,127→24,817건, 겹침 0. 본섬·본토 적용 범위 및 실험용 분리 확인. 함단 B07, 사모스 B08 이월.

### B07 West Asia 500–999 · 2026-12-18

west2_b07_review — **[d46bdd50](west-500-frontiers.md) 이월 승인.** 함단 왕조 1,361건 및 중앙아시아 270건 공동 이월. 3909행은 1000~1009년에 재검토.

### West Asia 500–999 · Samos preview

samos_preview_review — a59571f5 보류 후 [9b93f209](west-500-samos.md) 재검토 승인. 오버레이 판별 조건 복원 및 회귀 검사 통과. 사용자 위임에 따라 900~961년 사모스 본섬 신뢰도 1 표시만 반영. B09에서 양 끝 전환 확인.

### B08 West Asia 500–999 · 2026-12-18

west2_b08_review — **[b0b77822](west-500-islands.md) 이월 승인.** 80,010개 구역 대조 완료. 634~637년 3871과 2342 두 곳 모두 델타 귀속 보류. 899/900 및 961/962 전환 재확인.

### B09 West Asia 500–999 · 2026-12-18

west2_b09_review — **[aede49be](west-500-views.md) 이월 승인.** 44개 국가·정치체 105개 상태. 저부하 재검사 해시 동일. 대규모 자동 재개 실증은 다음 촬영에서 확인.

### Europe 500–999 · Norway preview

norway_preview_review — [d4e20b05](europe-500-norway.md) 표시 승인 권고. 위임에 따라 노르웨이 866~869년 중복만 신뢰도 1 반영. 866년 두 각도 확인. 867~869년은 동일 상태, 수동 미검사. 주변 해안과 섬 미귀속 유지.

### Europe 500–999 · Mediterranean islands

eu500_island_review — [83b0f04b](europe-500-isles.md) 15개 본섬 28건 표시 승인. 위임에 따라 신뢰도 1로 반영. 611건 최소 원본 피복률 82.85%. 시칠리아 500년 및 마요르카·메노르카 950년 확대, 950년 회전 확인. 나머지 본섬 12곳과 다른 연도는 수동 미검사. 본토는 별도 검토.

### Europe 500–999 · Italy mainland

eu2_italy_review — [583fe48c](europe-500-peninsula.sha256) 동고트 500~533년, 동로마 555~566년 표시 승인. 위임에 따라 신뢰도 1 반영. 8개 상태별 26곳 보완, 북쪽 단면 2곳 보류. 500·555년 확대 및 555년 회전 확인. 칼라브리아와 타란토만 내부 짧은 선은 B09 원인 확인 필요. 다른 연도 수동 미검사.

### Europe 500–999 · Iberia mainland

eu2_iberia_review — [9dbdb658](europe-500-iberia.sha256) 서고트 661~709년, 코르도바 936~989년 2건 표시 승인. 위임에 따라 신뢰도 1 반영. 19개 상태별 6곳 보완. 680·950년 확대 및 회전 확인. 에브로강 하구 북쪽 공백은 B09 범위 대조, 포르멘테라는 B08, 북아프리카는 다음 묶음에서 별도 조사. 다른 연도 수동 미검사.

### B06 Europe 500–999 · 2026-12-18

eu2_b06_review — **[dec7eabc](europe-500-coast.md) 이월 승인.** 147개 국가·정치체 105개 상태. 도서 611건, 본토 27건 확인. 노르웨이 비교 스크립트 구버전 해시 복원 확인. 내부 선·에브로강 하구 B09 대조 예정.

### B07 Europe 500–999 · 2026-12-18

eu2_b07_review — **[3b726675](europe-500-frontiers.md) 이월 승인.** 프랑크 왕국 내부 공유 32쌍 v232~235의 내부선 노출은 B08에서 검사. 루스·푸아티에·데인로 등 정밀도 보류 유지.

### Europe 500–999 · B08 preview

eu2_pityusic_review — [a637d370](europe-500-pityusic.md) 이비사·포르멘테라 6건과 이드리스·루스탐 교차 표시 1건 승인. 위임에 따라 신뢰도 1 반영. 950년 두 섬 확대·회전, 800년 접점 확인. 북아프리카 삼각형 공백과 해안 빈 띠는 아프리카로 이관. 다른 연도 수동 미검사.

### Europe 500–999 · Iceland 860–935

eu2_iceland_review — [6b50a3a5](europe-500-iceland.md) 서프랑크 왕국의 아이슬란드 도형 63개 표시 제외 승인. 105개 상태 독립 대조. 위임에 따라 신뢰도 1 반영. 860년 남동부와 926년 북서부 확대 확인. 다른 연도 및 회전은 수동 미검사.

### B08 Europe 500–999 · 2026-12-19

eu2_b08_review — **[c35024ad](europe-500-islands.md) 이월 승인.** 재검사 2회, 프랑크 4개 상태 내부선 8개씩 숨김, 909개 테스트 통과. 미귀속·부분 채움·역사적 근거 보류 유지.

### B09 Europe 500–999 · 2026-12-19

eu2_b09_review — **[f1f9bbf5](europe-500-views.md) 이월 승인.** 147개 ID, 3,860행과 79,842쌍 대조. 칼라브리아·에브로·남프랑스·마그레브·노르웨이·센강 보류 유지.

### B06 Africa 500–999 · Malta and Gozo · 2026-12-19

af2_malta_review — [88f9c13d](africa-500-maltese.md) 536~869년 몰타·고조섬 두 건 광역 귀속 표시 승인. 사용자 위임에 따라 신뢰도 1로 반영. 정확한 통치 기간 보류. 고조섬 자료는 검토자가 PDF 145쪽에서 인장 기록을 대조했다.

### B06 Africa 500–999 · 2026-12-19

af2_b06_review — **[d4629382](africa-500-coast.md) 이월 승인.** 24개 ID와 74개 조사 키 확인. 몰타·고조섬 각 69건 반영. B08~09 교차 검증과 B10 Q7903 검토 필요.

### B07 Africa 500–999 · 2026-12-19

af2_b07_review — **[bcfe0ca5](africa-500-frontiers.md) 이월 승인.** 공유 좌표와 방향 및 근거 색인 243행 확인. 장거리 직선 86종과 직각 125종 미해결.

### B08 Africa 500–999 · Djerba · 2026-12-19

af2_djerba_review — [a1290ba5](djerba-500.md) 602~646년 14개 상태 제르바섬 표시 승인. 사용자 위임에 따라 신뢰도 1로 반영. 647년 정복일 확정은 보류.

### B08 Africa 500–999 · 2026-12-19

af2_b08_review — **[326463ae](africa-500-islands.md) 이월 승인.** 세 지역 구성요소와 10,644쌍 회귀 확인. 경고 6건 유지. B09는 재검사 자료 사용.

### B09 Africa 500–999 · 2026-12-19

af2_b09_review — **[92674bfa](africa-500-views.md) 이월 승인.** 105개 상태, 국가 비교 753행과 변경 1,634쌍 대조. 노출 9,258건과 띠 경고 29,847건 유지.

### B06 North America and Caribbean 500–999 · 2026-12-19

am2_b06_review — **[1444a76e](america-500-coast.md) 이월 승인.** 세 해안권 누적 노출 3,731건. 카리브 자료 공백과 Q2379418 명칭은 B10 이월.

### B07 North America and Caribbean 500–999 · 2026-12-19

am2_b07_review — **[9f479342](america-500-frontiers.md) 이월 승인.** 장거리 직선 10종 432건과 계단형 1종 32건. 관할 경계 미확정.

### B08 North America and Caribbean 500–999 · 2026-12-19

am2_b08_review — **[ec85b29a](america-500-islands.md) 이월 승인.** 1,540개 섬과 구성요소 438개 대조. 섬 9개와 분리 영역 2개 전환은 B09 확인.

### B09 North America and Caribbean 500–999 · 2026-12-19

am2_b09_review — **[b197f539](america-500-views.md) 이월 승인.** 105개 상태와 국가별 비교 389행 확인. 소형 영역 두 곳은 점 접촉으로 정정.

### B06 South America 500–999 · 2026-12-19

sam2_b06_review — **[163f6115](sam-500-coast.md) 이월 승인.** 91개 상태 자료 공백. 14개 상태 치무 노출 42건 보류.

### B07 South America 500–999 · 2026-12-19

sam2_b07_review — **[91a70204](sam-500-frontiers.md) 이월 승인.** 직선·계단형 경고 없음. 내륙 7개 구간 미확정.

### B08 South America 500–999 · 2026-12-19

sam2_b08_review — **[11be5dec](sam-500-islands.md) 이월 승인.** 섬 350개와 105개 상태 대조. 과냐페·마카비 자료 부족 이월.

### B09 South America 500–999 · 2026-12-19

sam2_b09_review — **[3249ff35](sam-500-views.md) 이월 승인.** 89년 참조와 336장 전수 비교. 내륙선과 도서 분리 확인.

### B06 oceania-pacific 500–999 · 2026-12-19

oc2_06_review — **[7a82cb64](2-oceania-pacific-06.md) 해당 없음 승인.** 2,023행과 해안 34,951개 대조. 물리 구성요소 874개 자료 공백.

### B07 oceania-pacific 500–999 · 2026-12-19

oc2_07_review — **[b97412b0](2-oceania-pacific-07.md) 해당 없음 승인.** 전 세계 참조 787,970건에서 지역 경계와 접점 없음.

### B08 oceania-pacific 500–999 · 2026-12-19

oc2_08_review — **[f0a15784](2-oceania-pacific-08.md) 해당 없음 승인.** 표시 도형 21,684개 지역 제외와 물리 구성요소 874개 확인.

### B09 oceania-pacific 500–999 · 2026-12-19

oc2_09_review — **[f38f813d](2-oceania-pacific-09.md) 해당 없음 승인.** 연도·학설 참조 560건 확인. 촬영 대상 없음.

### B06 polar-remote 500–999 · 2026-12-19

pr2_06_review — **[8df1a9b1](2-polar-remote-06.md) 해당 없음 승인.** 위도 경계 검사 수정 후 531개 구성요소와 74,074개 해안선 구간 대조.

### B07 polar-remote 500–999 · 2026-12-19

pr2_07_review — **[de2bdf9c](2-polar-remote-07.md) 해당 없음 승인.** 전 세계 787,970건 중 지역 참조와 접점 없음.

### B08 polar-remote 500–999 · 2026-12-19

pr2_08_review — **[562ce170](2-polar-remote-08.md) 해당 없음 승인.** 표시 도형 21,684개 지역 제외와 지형 식별자 531개 확인.

### B09 polar-remote 500–999 · 2026-12-19

pr2_09_review — **[72fcf8e0](2-polar-remote-09.md) 해당 없음 승인.** 연도·학설 560건 일치. 전체 938개 테스트 통과. 근거 경고 6건 유지.

### B06 East Asia 1000–1499 · island preview · 2026-12-19

east3_island_review — [3346dd69](east-1000-island-preview.md) 신뢰도 1 표시 규칙 119건 승인. 사용자 위임에 따라 반영. 69개 상태와 1,453건의 적용 기록, 브라우저 원본 72장 대조. 개별 사용자 투표나 역사적 지배 확정은 아님. B06 전체와 B09는 별도 심사.

### B06 East Asia 1000–1499 · additional shoreline preview · 2026-12-19

east3_honshu_review — [56f245fc](insular-preview.md) 혼슈·후쿠에·오키나와 표시 8건 승인. 신뢰도 1 유지. 107건 적용 기록과 대표 화면 4장 검토. 사용자 위임에 따른 표시 승인으로, 연도별 지배 확정과 B06 전체 승인은 제외.

### B06 East Asia 1000–1499 · 2026-12-19

east3_06_review — **[6db025e8](east-1000-coast.md) 이월 승인.** 표시 규칙 127건과 적용 1,560건, 접점 교차 면적 0, 전체 952건 통과. 잔여 해안 경고는 모두 보류.

### B07 East Asia 1000–1499 · 2026-12-19

east3_07_review — **[97b86c27](east-1000-frontiers.md) 이월 승인.** 36개 ID와 서요 11건 확인. 직선 2,929건·계단형 348건 근거 보류. 복원 0건. 관련 테스트 15건 통과.

### B08 East Asia 1000–1499 · 2026-12-19

east3_08_review — **[b6e03bcd](east-1000-islands.md) 이월 승인.** 접점 17건 복원 후 검사 대상 중복 9→0건, 15개 테스트와 배포용 화면 34장 확인. 남아시아 8건과 1220년 중앙북아시아 접점 재검토 필요.

### B09 East Asia 1000–1499 · 2026-12-19

east3_09_review — **[3a856f44](east-1000-views.md) 이월 승인.** JPEG 50,774장·PNG 610장, 956개 테스트 통과. 해안 경고 15,079건·근거 경고 6건·경계 픽셀 차이 유지. 미확정 귀속은 완료 제외.

### B06 Southeast Asia 1000–1499 · maritime preview · 2026-12-19

sea3_preview_review — [b63c443c](sea-1000-preview.md) 발리·하이난 본섬 표시 12건 위임 승인. 신뢰도 1 유지. 69개 상태의 적용 126건과 대표 화면 검토. 내륙 지배권과 배포는 제외.

### B06 Southeast Asia 1000–1499 · 2026-12-19

sea3_06_review — **[96ff1d6d](sea-1000-coast.md) 이월 승인.** 65,343개 참조 확인. 12개 규칙 126회 적용, 자바 침범 30건 제거. 전체 957개 테스트 통과.

### B07 Southeast Asia 1000–1499 · 2026-12-19

sea3_07_review — **[942b7c9f](sea-1000-frontiers.md) 이월 승인.** 52개 ID와 참조 전수 확인. 내륙 복원 0건. 테스트 15건 통과.

### B08 Southeast Asia 1000–1499 · junctions · 2026-12-19

sea3_cut_review — [17d4df6e](bagan-preview.md) 찬드라·버간 중복 표시 제거 1건과 팔라 접점 두 곳 복원 위임 승인. 신뢰도 1, 역사적 귀속 보류.

### B08 Southeast Asia 1000–1499 · 2026-12-19

sea3_08_review — **[b08fb742](sea-1000-islands.md) 이월 승인.** 중복 10→0건, 해안 측정값과 원본 내륙 경계 원장 일치. 전체 958건 통과. 팔라 접점은 남아시아에서도 재검토.

### B09 Southeast Asia 1000–1499 · 2026-12-19

sea3_09_review — **[37030c6f](sea-1000-views.md) 이월 승인.** JPEG 46,594장·PNG 20장과 전체 959개 테스트 확인. 기존 근거 경고와 1471년 시기 보류 유지. 경계 11픽셀은 B11에서 재확인.

### B06 South Asia 1000–1499 · Kutch · 2026-12-19

south3_kutch_review — [f44b3193](kutch-preview.md) 1000~1110년 쿠치 표시 중복 제거 1건 위임 승인. 신뢰도 1, 15개 상태와 6쌍의 화면 대조. 역사적 귀속 및 1111년 이후 보류.

### B06 South Asia 1000–1499 · Pandya · 2026-12-19

south3_pandya_review — [3f353400](pandya-preview.md) 촐라·판디아와 판디아·호이살라 중복 채움 제거 2건 위임 승인. 신뢰도 1. 두 구간의 시작·종료 화면과 원본 합집합 보존 확인. 좁은 공백과 역사적 귀속은 보류.

### B06 South Asia 1000–1499 · 2026-12-19

south3_06_review — **[95a54d1e](south-1000-coast.md) 이월 승인.** 52,525개 참조와 표시 수정 3건, 테스트 966개 통과 확인. 해안 171개 창의 경고와 근거 경고 6건 유지. 내륙 교차와 섬 분할은 B08에서 재검사.

### B07 South Asia 1000–1499 · 2026-12-19

south3_07_review — **[fd4d9463](south-1000-frontiers.md) 이월 승인.** 126개 조합과 진단 색인 대조, 테스트 8개 통과. 긴 직선 3,801건·계단형 202건 및 면적 중첩은 B08 검토 대상.

### B08 South Asia 1000–1499 · Contacts · 2026-12-19

south3_overlap_review — [388c9f4c](south-1000-preview.md) 접점 365개 복원과 신뢰도 1의 중복 채움 제거 9건 위임 승인. 84건 동시 적용과 시작·종료 화면 36장, 확대 도해 9개 확인. 로하라 등 실제 귀속과 나머지 B08은 별도 검토.

### B08 South Asia 1000–1499 · Lanka · 2026-12-19

south3_lanka_review — [02ca3c66](south-1000-lanka.md) 1072~1110년·1169~1176년 폴론나루와의 명목상 본섬 범위 표시 2건 검토 승인. 인접 연도 화면 일치, 석호와 해협 유지. 리뷰에서 지적한 개별 승인 절차는 사용자의 최종 확인 전까지 자체 판단으로 진행하라는 위임에 따라 처리함. 개별 사용자 투표는 없음.

### B08 South Asia 1000–1499 · 2026-12-19

south3_08_review — **[742f7c07](south-1000-islands.md) 이월 승인.** 408건 중복 해소와 재검사 차이 138건 확인. 정밀도 진단 4,003건과 근거 경고 6건 유지. 쿠치 317·318 상태는 B09 화면 확인.

### B09 South Asia 1000–1499 · 2026-12-19

south3_09_review — **[d3f65bb5](south-1000-views.md) 이월 승인.** 전체 981개 테스트와 사진 40,214장·무손실 3,336장 검사 기록 및 쿠치 표본 확인. 미설명 표본 0건. 쿠치 40.364㎢, 벵골·오디샤 빈 띠와 해안 경고 5,481건 유지.

### B06 Central and North Asia 1000–1499 · 2026-12-19

central3_06_review — **[c37555ba](central-1000-coast.md) 이월 승인.** 초기 집계 오류 정정 후 재심 승인. 지역 내 6,144건과 인접 10건 재대조. 28개 원장과 사본 3개 재검사, 테스트 28개 통과. 인접 10건 서아시아로 이월.

### B07 Central and North Asia 1000–1499 · 2026-12-19

central3_07_review — **[9e0689df](central-1000-frontiers.md) 이월 승인.** 59개 식별자와 공유 경계 12,848쌍, 진단 색인 및 테스트 8개 확인. 몽골 접점 321 상태는 B08 재검사.

### B08 Central and North Asia 1000–1499 · Tver · 2026-12-19

central3_tver_review — [1e311ac6](tver-preview.md) 트베리 중복 제거 위임 승인. 신뢰도 1. 두 상세 카드에 1485년 병합과 원자료 시기 안내 유지. 유럽에서 재검사.

### B08 Central and North Asia 1000–1499 · 2026-12-19

central3_08_review — **[2127dcdd](central-1000-islands.md) 이월 승인.** 6,312쌍과 20개 테스트 확인. 트베리 미리보기와 최종 검사 일치. 1485년 시기 차이와 유럽 재검토, 도서 귀속과 기존 경고 6건 유지.

### B09 Central and North Asia 1000–1499 · 2026-12-19

central3_09_review — **[4fef263a](central-1000-views.md) 이월 승인.** 988개 테스트, 포맷 수정 후 품질 검사와 트베리 표본 확인. B11 경계 대비, 유럽 시기 재검토 및 섬·내륙 보류 유지.

### B06 West Asia 1000–1499 · Thrace and Argos · 2026-12-19

west3_contact_review — [01406647](west-1000-preview.md) 원본 점 22개 복원과 중복 채움 제거 2건 기술 검토 승인. 리뷰 후 사용자의 중간 판단 위임에 따라 반영. 개별 사용자 투표는 없음. 1401년·1415년 대조군 동일. 실제 귀속 및 1403년 시기 보류.

### B06 West Asia 1000–1499 · Eastern Mediterranean · 2026-12-19

west3_straits_review — [6d08a03b](west-1000-straits.md) 본섬 7개 표시 17건 승인. 293회 적용, 브라우저 34쌍 차이 확인. 중간 판단 위임으로 반영. 개별 사용자 투표 없음. 1497–1501 상태는 1500년 이후 연장 전 재검토.

### B06 West Asia 1000–1499 · Anatolia · 2026-12-19

west3_anatolia_review — [818cfacf](west-1000-anatolia.md) 신뢰도 1 표시 2건 승인. 13개 적용 상태, 변경 4쌍 및 대조군 3쌍, 1491년 보드룸 보류 확인. 중간 판단 위임으로 반영. 개별 사용자 투표 없음. 1492–1501년과 1522년까지의 보드룸 재검토.

### B06 West Asia 1000–1499 · 2026-12-19

west3_06_review — **[6380f2ef](west-1000-coast.md) 이월 승인.** 변경 615건, 인접 10건과 테스트 995건 확인. 재빌드 전후 public/data 동일. 시대 전환 보류와 기존 경고 6건 유지.

### B07 West Asia 1000–1499 · 2026-12-19

west3_07_review — **[a3449a46](west-1000-frontiers.md) 이월 승인.** 원본 558행 대조 예외 0건과 테스트 996건 확인. 호라즘·몽골 시기 및 접점 B08 재검토.

### B08 West Asia 1000–1499 · Argos · 2026-12-19

west3_argos_review — [03adf8f4](west-1000-argos.md) 승인. 크레타섬과 아르고스 동시 표시 회귀 수정. 69개 상태 해안 측정과 B06·B07 해시 확인. 화면 비교와 배포 규칙 재검사 통과.

### B08 West Asia 1000–1499 · Samos and Imbros · 2026-12-19

west3_archipelago_review — [46f3b018](west-1000-archipelago.md) 신뢰도 1 표시 11건 승인. 112회 적용 중 신규 26회, 전환기 보류와 화면 22쌍 확인. 중간 판단 위임으로 반영. 개별 사용자 투표 없음. 1407년 주변 본토와 1497–1501년 연장 보류.

### B08 West Asia 1000–1499 · 2026-12-19

west3_08_review — **[c1d4a32d](west-1000-islands.md) 이월 승인.** 112건 변경과 내륙 기록 동일 확인. 9,430쌍 중 중복 없음. 테스트 1,003건 통과. 해안 경고 17,614건 및 호라즘·몽골 시기 보류.

### B09 West Asia 1000–1499 · 2026-12-20

west3_09_review — **[6345f4f7](west-1000-views.md) 이월 승인.** 화면 누락과 해시 확인, 1,005개 테스트 통과. 해안 경고 17,614건, 기존 경고 6건 유지. 대비 36픽셀 B11 재검토.

### B06 Europe 1000–1499 · Nested claims · 2026-12-20

eu3_contacts_review — [d88143f9](europe-1000-contacts.md) 표시 23건과 원본 점 9개 승인. 101건 중복 해소 및 합집합 차이 0 확인. 52쌍 중 대조군 6쌍과 트리어 4쌍 동일. 사용자 중간 판단 위임으로 반영, 개별 투표 없음. 프로방스 해안 및 1500년 이월 구간 확인 필요.

### B06 Europe 1000–1499 · Six islands · 2026-12-20

eu3_coast_review — [7ed244d9](europe-1000-coasts.md) 별도 검토 승인. 11건, 174회 적용. 사용자 중간 판단 위임으로 반영. 검토와 별도로 시작·종료 화면 22쌍 변화 확인. 메노르카 남서 해안의 원본 직선 B09 재확인.

### B06 Europe 1000–1499 · Mainland · 2026-12-20

eu3_pocket_review — [7644f00f](europe-1000-mainland.md) 3건 승인. 나폴리와 프로방스 34회 원본 면적 손실 0. 사용자 중간 판단 위임으로 반영. 별도 브라우저 검사에서 대상 10쌍 변화, 1450·1481·1500년 대조군 3쌍 동일.

### B06 Europe 1000–1499 · Riviera · 2026-12-20

riviera_review — [616340cb](europe-1000-mainland.md) 추가 1건 승인. 사용자 중간 판단 위임으로 반영. 신규 4회 원본 면적 손실 0, 기존 34회 동일. 화면 2쌍만 변화, 대조군 3쌍 동일. 서쪽 공백 귀속 보류.

### B06 Europe 1000–1499 · 2026-12-20

eu3_06_review — **[4c8cc73e](europe-1000-coast.md) 이월 승인.** 표시 규칙 38건 승인, 중복 경고 0건. 테스트 1,014건 통과. 해안 경고 48,286건과 합치기 실패 94건 보류. 메노르카 B09 재검사.

### B07 Europe 1000–1499 · 2026-12-20

eu3_07_review — **[8d0bcd5f](europe-1000-frontiers.md) 이월 승인.** 원본 참조 371,901건 모두 인접점 일치. 9개 테스트 통과. 정밀도 331,128건 및 트베리 시점 보류.

### B08 Europe 1000–1499 · 2026-12-20

eu3_08_review — **[48097ad6](europe-1000-islands.md) 이월 승인.** 26,476쌍 중 겹침 0건. 테스트 10건 통과. 1279~1284년 시칠리아 누락 및 귀속 보류. 메노르카 B09 확인.

### B09 Europe 1000–1499 · 2026-12-20

eu3_09_review — **[86053af7](europe-1000-views.md) 이월 승인.** 화면 누락 없음, 테스트 1,016건 통과. B06 import 1줄 차이 확인. 메노르카 직선, 시칠리아 누락, 해안 경고 및 B11 대비 20픽셀 보류.

### B06 Africa 1000–1499 · Malta and Gozo · 2026-12-20

af3_maltese_review — [706aa684](africa-1000-maltese.md) 독립 승인. 6건 86회, 사용자 중간 판단 위임으로 반영. 브라우저 6쌍 변화, 대조군 6쌍 동일. 1305년 포함 양 섬 내부 표본 색상 동일 확인. 검사용 그림 색 배정을 왕국별로 통일.

### B06 Africa 1000–1499 · 2026-12-20

af3_06_review — **[07fa8959](africa-1000-coast.md) 이월 승인.** 테스트 1,018건 통과. 몰타·고조 43개 상태씩 재검사. 제르바·케르케나 귀속, Q7903 명칭 불일치와 1500년 전환 보류.

### B07 Africa 1000–1499 · 2026-12-20

af3_07_review — **[75ac1a5b](africa-1000-frontiers.md) 이월 승인.** 41,210건 원본 인접점 일치, 테스트 9건 통과. 역사적 정밀도 38,300건 보류.

### B08 Africa 1000–1499 · Atlantic · 2026-12-20

af3_atlantic_review — [44e0bf74](atlantic-1000.md) 독립 승인. 10건 91회, 사용자 중간 판단 위임으로 반영. 브라우저 20쌍 모두 변화. 라고메라 북동쪽 바탕 해안 직선 B09 확인.

### B08 Africa 1000–1499 · 2026-12-20

af3_08_review — **[a3be4a1f](africa-1000-islands.md) 이월 승인.** 도서 10건 91회 적용, 경고 91건 해소. B07 결과 동일 재승인. 테스트 1,020건 통과. 라고메라 직선 재확인.

### B09 Africa 1000–1499 · 2026-12-20

af3_09_review — **[3c80a7d7](africa-1000-views.md) 이월 승인.** 화면 누락 및 범위 밖 픽셀 0건. 테스트 1,021건 통과. 라고메라 직선 및 1500년 전환 보류.

### B06 North America and Caribbean 1000–1499 · 2026-12-20

na3_06_review — **[145251a9](america-1000-coast.md) 이월 승인.** 9,834개 참조 확인, 중복 경고 0건. 테스트 5개 통과. 베라크루스 접점 B08 및 히스파니올라 시점 B10 확인.

### B07 North America and Caribbean 1000–1499 · 2026-12-20

na3_07_review — **[3bf10c9c](america-1000-frontiers.md) 이월 승인.** 9,834건 인접점 일치. 테스트 9건 통과. 정밀도 8,265건 보류.

### Cozumel · 2026-12-20

na3_cozumel_review — **[010b6c8e](cozumel.md) 표시 승인.** 최종 확인 위임에 따라 초안 1건 reviewed만 변경. 1450~1499년 본섬 한정.

### B08 North America and Caribbean 1000–1499 · 2026-12-20

na3_08_review — **[9c726ba4](america-1000-islands.md) 이월 승인.** 코수멜 11개 상태만 변경. 충돌 0건, 1,022개 테스트 통과.

### B09 North America and Caribbean 1000–1499 · 2026-12-20

na3_09_review — **[89f007c5](america-1000-views.md) 이월 승인.** 242쌍 변경, 범위 밖 차이 0. 테스트 1,023건 통과. 1500년 전환 B10 확인.

### B06 South America 1000–1499 · 2026-12-20

sam3_06_review — **[7f33a066](sam-1000-coast.md) 이월 승인.** 테스트 7건 통과, 중복 0건. 치무·잉카 접경 B07, 푸나섬 B08 재검토.

### B07 South America 1000–1499 · 2026-12-20

sam3_07_review — **[4759a95b](sam-1000-frontiers.md) 이월 승인.** 접경 32쌍 방향·좌표 일치. 테스트 9건 통과. 공존 시점 B10 재확인.

### B08 South America 1000–1499 · 2026-12-20

sam3_08_review — **[c1395b1e](sam-1000-islands.md) 이월 승인.** 테스트 10건 통과. 분리 도형 4곳 B09, 푸나섬 전환 B10 재검토.

### B09 South America 1000–1499 · 2026-12-20

sam3_09_review — **[191356a6](sam-1000-views.md) 이월 승인.** 테스트 20건 통과. 공존 시점과 푸나섬 1500년 전환 B10 재검토.

### B06 Oceania and Pacific 1000–1499 · 2026-12-20

oc3_06_review — **[4287e50b](3-oceania-pacific-06.md) 해당 없음 승인.** 원본 3,373행 검사, 해안 34,951개. 테스트 4건 통과. 자료 공백 이월.

### B07 Oceania and Pacific 1000–1499 · 2026-12-20

oc3_07_review — **[e6ff9b71](3-oceania-pacific-07.md) 해당 없음 승인.** 전 세계 참조 781,907건, 해당 지역 0건. 테스트 4건 통과.

### B08 Oceania and Pacific 1000–1499 · 2026-12-20

oc3_08_review — **[1d1cea06](3-oceania-pacific-08.md) 해당 없음 승인.** 표시 도형 20,457개와 지형 키 874개 검사. 테스트 4건 통과.

### B09 Oceania and Pacific 1000–1499 · 2026-12-20

oc3_09_review — **[7e72a459](3-oceania-pacific-09.md) 해당 없음 승인.** 500개 연도·학설 참조 일치. 대상 화면 0건, 테스트 4건 통과.

### B06 Polar and remote 1000–1499 · 2026-12-20

pol3_06_review — **[b3de6870](polar-1000-coast.md) 이월 승인.** 폐합선 752개 제외, 중복 0건. 테스트 19건 통과. 그린란드 B08 대조.

### B07 Polar and remote 1000–1499 · 2026-12-20

pol3_07_review — **[88df67db](polar-1000-frontiers.md) 이월 승인.** 테스트 9건 통과. 1450년·1475년 전환 B10 재검토.

### B08 Polar and remote 1000–1499 · 2026-12-20

pol3_08_review — **[c556b12e](polar-1000-islands.md) 이월 승인.** 인접 3개 지역 공유 관측 966건 일치. 테스트 11건 통과.

### 1000–1499 formatting check · 2026-12-20

oc3_pol3_format_review — 오세아니아 B06 JSON 서식만 변경. 초기 JSON.stringify 2칸 들여쓰기와 마지막 줄바꿈으로 기존 해시를 복원해 단계별 승인 유지 확인. 오세아니아 B06~09와 극지 B06~08 순으로 72ccf887 → 4287e50b, c8d459e7 → e6ff9b71, d583d1ae → 1d1cea06, b49ca6e4 → 7e72a459, b52ade81 → b3de6870, b80d094a → 88df67db, cec4af6e → c556b12e.

### B09 Polar and remote 1000–1499 · 2026-12-20

pol3_09_review — **[79fe3845](polar-1000-views.md) 이월 승인.** 인접 경고만 있는 39개 상태 포함. 테스트 1,028건 통과.

### East Asia 1500–1799 display · 2026-12-20

east4_preview_review — **[52672edb](east-1500-preview.md) 위임 반영 승인.** 61건 reviewed만 변경. 1,816건 적용 검사, 브라우저 132장 확인. 분할 귀속 예외 유지.

### B06 East Asia 1500–1799 · 2026-12-20

east4_06_review — **[846c5fd8](east-1500-coast.md) 이월 승인.** 61건·1,816회 적용, 테스트 1,030건 통과. 류큐 9개 상태 B08 정정, 선택 B09 재확인.

### B07 East Asia 1500–1799 · 2026-12-20

east4_07_review — **[edf7feb7](east-1500-frontiers.md) 이월 승인.** 합성 예외 658건·접점 343곳 검증. B08 류큐 분리 후 재검증

### B08 East Asia 1500–1799 · 2026-12-20

east4_08_review — **[d33af576](east-1500-islands.md) 이월 승인.** 류큐·도서 16건 위임 승인, 7,992쌍 겹침 없음. B06·B07 재승인.
