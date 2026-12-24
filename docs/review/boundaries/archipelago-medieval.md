# B06 East Asia 500–999 · six missing island components

[Exact drafts](archipelago-medieval-draft.json) · [Preview](archipelago-medieval.png) · [Prior empty components](pre-japan/whole-windows.md). Gold marks current empty land, green shows proposed coverage, gray is surrounding land for context only. Rows have separate scales. Every target has zero prior fill across 105 states. These are new display attributions, confidence 1. Apply each suffix to both nara-710- (710–792, Q189178) and heian-793- (793–999, Q193292). Use existing display periods including the 793 split. No claim that the dates mark accession or a change of island control. Hold earlier states pending separately dated evidence. Modern Natural Earth outlines stand in for historic shores.

1. shikoku · 6732 · [Awa, Sanuki, Iyo and Tosa](pre-japan/shikoku-research.md) and the [four-province route](https://sitereports.nabunken.go.jp/files/attach/18/18206/13733_2_%E5%8F%A4%E7%94%BA%E9%81%BA%E8%B7%A1.pdf#page=90). Administrative evidence supports the main island even though the precise Iyo capital remains uncertain.
2. sado · 3748 · [Sado City](https://www.city.sado.niigata.jp/uploaded/attachment/15180.pdf#page=40) describes the province and the district expansion in 721.
3. tsushima-north and tsushima-south · 1063 and 1060 · [Tsushima City](https://www.city.tsushima.nagasaki.jp/material/files/group/6/keikankeikaku.pdf#page=36) records two districts under Dazaifu. The [canal](https://www.tsushima-net.org/tourism-history/manzekibashi/) is much later. Keep the modern land split for rendering only. No historic waterway or district boundary inferred.
4. iki · 1058 · [Iki province](https://kotobank.jp/word/%E5%A3%B1%E5%B2%90%E5%9B%BD-30106) and [Dazaifu](https://www.city.dazaifu.lg.jp/site/bunkazai/2379.html) support the main island.
5. dogo · 1066 · [Shimane](https://www.pref.shimane.lg.jp/life/bunka/bunkazai/shiseki/sanninshisekinwkaigi/shiseki-exploration/oki-kofun_index.html) and [Oki province](https://kotobank.jp/word/%E9%9A%A0%E5%B2%90%E5%9B%BD-39942) support Dogo. Other Oki islands remain separate.

Run archipelago-scan.mjs and format the draft. archipelago-check.mjs --preview verifies 366 applications including both endpoints, unchanged prior parts, exact pinned rings, no crossings or overlaps. Without preview all 105 states exclude the drafts. archipelago-preview.mjs draws the pinned masks. Polygon owners can become MultiPolygon from 814. Regressions include point selection and winding.

Browser at 0.08 compared Shikoku in 710 and the other islands in 793 with and without preview. Checked 709 Shikoku exclusion and rotated 814 Shikoku and 999 Tsushima. Clicked Shikoku and Iki in 710, Dogo in 793 and both Tsushima components and Sado in 814. Verified Nara and Heian source lists. Remaining views await approval. Production build excluded all 12 drafts.

831 tests, typecheck, lint, formatting and validations passed with six prior warnings.
