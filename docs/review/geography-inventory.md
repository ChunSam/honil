# Phase 11-1 — Geography inventory

Reviewed 2026-12-16 against Phase 10 (`d6b411b`). These are pilot candidates only. Keep existing borders, events and ownership unchanged.

## River evidence

[1:10m rivers and lake centerlines](https://raw.githubusercontent.com/nvkelso/natural-earth-vector/ca96624a56bd078437bca8184e78163e5039ad19/geojson/ne_10m_rivers_lake_centerlines.geojson) are [public domain](https://www.naturalearthdata.com/about/terms-of-use/). Credit Natural Earth alongside the existing land and sea credits. The local SHA-256 matches `scripts/overlay/sources.ts` (`bb854a900ecbd3b408df46d5e16e3e0f974ba55993f9d8b5c26e855273c0905a`).

All 1,455 features lack `ne_id`. Use the pinned digest with the loader's zero-based row key and verify the name, river number and endpoints before reuse. Recheck on every source update. Rows 411 and 412 also carry the English name Han.

| Candidate | Row / rivernum | Start → end (longitude, latitude)             | Decision                                                    |
| --------- | -------------- | --------------------------------------------- | ----------------------------------------------------------- |
| 한강      | 875 / 626      | 127.183116, 37.580268 → 126.755463, 37.637885 | Pilot this single line within its recorded extent.          |
| 남한강    | 794 / 555      | 128.878917, 37.405097 → 127.183116, 37.580268 | Test exact endpoint continuity with 875. Keep its own name. |

Only these two rows contain the shared longitude. No separately named Bukhan or Pukhan line was found. Neither the full branch network nor an outlet to the sea is established. Leave gaps open and describe the lines as modern reference geography. Defer worldwide selection until each course is checked.

## Places and dates

Credit Wikidata for [CC0 structured data](https://www.wikidata.org/wiki/Wikidata:Licensing). All 72 requested IDs in the 2026-12-15 overlay cache (`data-raw/wikidata/places.json`) passed `loadPlaces` with one distinct Earth P625 each. These are anchors, not a gazetteer. Keep [독도](https://www.wikidata.org/wiki/Q20317#P625) in `data-src/places-ko.json` independently.

- **Capital transition.** Test 537 → 538 → 539 around [백제의 사비천도](https://encykorea.aks.ac.kr/Article/E0071959). [Gongju's 2024 statistical yearbook, p. 34](https://www.gongju.go.kr/thumbnail/eBook/BOK_202412260423506900.pdf#page=34) identifies 웅진 with modern 공주 and 사비 with 부여. Show the move in 538 without implying both were capitals for that entire year.
- **Name change.** The same yearbook records 웅천주 → 웅주 in 757. Test 756–758 as administrative names. Do not imply unchanged boundaries or extend the name into undocumented periods.
- **Location review.** The separate 2026-12-14 event cache gives [부여 Q491098](https://www.wikidata.org/wiki/Q491098#P625) at 126.91250001, 36.2819444544. Use only as a modern reference. For 공주, check [UNESCO's component maps](https://whc.unesco.org/en/list/1477/maps/) against the municipal identification before selecting a representative point. No verified historical palace coordinates or approved Gongju point yet. Withhold both historical markers pending review.

## Integration constraints

Follow the curated ranks and missing-feature checks in `scripts/build-seas.ts`. River anchors must lie on their lines. Load static assets once through the optional layer path in `src/data/loader.ts`. In `src/globe/globe.ts`, rebuild complete path and HTML collections on updates so selections, sea names, Dokdo and event pins survive toggles.

## Phase 10 baseline

One local Vite run, headless Chrome 159.0.8154.59, SwiftShader, 1366×800, fresh context at `/?year=475`. A browser-only timestamp after `picker.update(features)` recorded first map state at 2,496 ms from navigation, before optional layers and paint. Mean uncompressed epoch size was 112,417 bytes across 506 indexed files (target ≤300 KB).

Dispatch slider input at year minus one. Measure through the same update callback and separately through two subsequent animation frame callbacks.

| Year | State update (ms) | Two-frame observation (ms) |
| ---- | ----------------: | -------------------------: |
| 476  |               3.2 |                       89.9 |
| 480  |               3.0 |                      129.4 |
| 490  |               1.8 |                      243.9 |

From canvas center, drag right 24 × 4 px, then send 24 wheel events of −20 px. Median / p95 frame intervals were 66.7 / 83.3 ms for drag (23 intervals) and 66.7 / 83.4 ms for zoom (71 intervals).

The 490 observation exceeded 200 ms. Frame callbacks cannot certify actual paint latency. Repeat on hardware before claiming the visual target. Compare layers off and on under identical conditions once implemented.
