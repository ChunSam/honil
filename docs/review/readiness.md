# 1.0 candidate assessment

For the subsequent fixes and outstanding editorial checks, see the [Phase 0–16 review](release-ui.md).

See [comparison](comparison.md), [playback](playback.md) and [country histories](country-histories.md) for revisions, findings and independent verdicts. The recommendation applies only once all three logs show final approval.

## Scope and editorial review

- The [six-country matrix](chronology.md) covers all 27 entries. The production JSON matches the reviewed source rows. Each title, citation and linked event source matched its matrix row. There are 17 distinct chronology URLs and 18 references to 16 existing events. Traditional dates, estimated moves, undated locations and gaps in map coverage remain visible. The relationship display reuses the two [Silla boundary interpretations](../../data-src/theories.json) and existing event evidence.
- Production contains 21 reviewed overlays, 124 events, 10 rivers and two routes. No new events, manual translations or overlay recipes were introduced. No new human approval is claimed. The validator and runtime tests exclude draft histories. The existing six unsupportedShare warnings concern goguryeo-south-han, japanese-rule-1910, joseon-1595, joseon-1636, soviet-1946 and usamgik-1946. The data and warnings remain unchanged.
- Korean help and About document cross-year search, comparison, playback and source attribution. Existing licence links were checked by the About tests.

## Reproduction

On Node 26.12.1 complete npm run build:data **before** the app build. Building during land regeneration produced an incomplete preview missing the coast index, tiles and seas. After regeneration the build contained 379 detailed tiles. All checks below used the completed assets.

Run npm run typecheck, npm run lint, npm run format:check, npm test, npm run validate:overlay, npm run validate:events, npm run validate:geography, npm run validate:trade, npm run validate:histories, npm run validate:reviews, BASE_PATH=/honil/ npm run build and git diff --check. All passed, including 547 tests across 61 files.

In the production preview with reduced motion, enable terrain and trade, compare 675 and 676, choose the alternate theory on B, swap, reload and exit. Play 660–668 with a selected stop at 660, open its source detail, change speed from 5 to 10, finish at 668, compare, exit, advance to 669 and reload idle. Keyboard and emulated touch checks passed.

| Chrome viewport | Comparison                   | Playback                          |
| --------------- | ---------------------------- | --------------------------------- |
| 360 × 740       | [Swap](compare/p16-360.jpg)  | [Finish](history/finish-360.jpg)  |
| 390 × 844       | [Swap](compare/p16-390.jpg)  | [Finish](history/finish-390.jpg)  |
| 844 × 390       | [Swap](compare/p16-844.jpg)  | [Finish](history/finish-844.jpg)  |
| 1024 × 768      | [Swap](compare/p16-1024.jpg) | [Finish](history/finish-1024.jpg) |
| 1366 × 800      | [Swap](compare/p16-1366.jpg) | [Finish](history/finish-1366.jpg) |

The [legacy 538 view after zoom and rotation](history/legacy.jpg) showed rivers and coastlines. About and back preserved the original 35.937840,128.045613,0.080000 camera exactly. Aborting histories preserved the profile. A fresh load with a 1.5 s delay restored entries and accessible names for Sabi actions and citations. Also exercised sidebar collapse, year input, search and return.

## Performance and limitations

Chrome with SwiftShader, 1366 × 800, separate fresh contexts on the same local preview. Each build's HTML and assets were served from its saved snapshot. These single local runs include browser warm-up and do not estimate production network latency.

| Metric                                 | Phase 15          | Phase 16          |
| -------------------------------------- | ----------------- | ----------------- |
| Gzip assets excluding data             | 614215 B          | 616581 B          |
| Local start to network idle            | 2613 ms           | 903 ms            |
| Warm 475/476 input task, single / dual | 2–3 / 3–5 ms      | 2–3 / 3–5 ms      |
| Sampled frame intervals, single / dual | 17–50 / 17–217 ms | 17–67 / 17–217 ms |
| JS heap, single / dual                 | 68 / 103 MB       | 68 / 103 MB       |

The new history file adds 1383 B gzip. Epoch files averaged 112458 B, below 300 KB. Input task time excludes paint. Both builds recorded a dual frame above 200 ms, so consistent end-to-end visual latency below 200 ms is unconfirmed. Twenty Baekje comparison and return cycles left one canvas. After garbage collection the DOM held at 380 elements and JS heap rose from 63.4 MB at cycle 5 to 64.5 MB at cycle 20. This short run cannot exclude slower growth. See the earlier logs for timer cancellation, renderer teardown and cache limits.

Physical phones, hardware GPU memory and speed, spoken screen-reader output and actual background-tab suspension remain unverified. Visibility events were simulated. Historical coverage is limited to six profiles and two documented comparison pairs.

## Decision and rollback

Recommend a 1.0 candidate for device testing after independent approval. Measure dual-view latency on target hardware and check touch, backgrounding and spoken navigation before a public release decision. No tag, merge or deployment is authorized by this assessment.

If a deployed candidate regresses, restore the last known good complete site artifact, including its matching data. For a source rollback revert the affected integrations in reverse dependency order, using adcb0de as the pre-comparison baseline. Rebuild data first, run the checks above and verify the old 538 link and year controls in preview before any authorized redeployment.
