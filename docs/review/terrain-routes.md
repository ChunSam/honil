# Terrain and trade route pilot

## Relief comparison

Production preview in Chrome SwiftShader, 1024×768, 1894, camera 36.85,128.06,0.08. [Original](terrain/flat.png), [shaded material](terrain/shade.png), [displaced patch](terrain/raised.png) and [shading at altitude 3](terrain/world.png). Clicked the center country in each capture and verified its panel opened. Zoom limits retain the coast, rivers and geography labels at their intended scales. The trial used the same Skadi heights in both variants. The 256² trial mesh at real elevation divided by 6,371,000 above the country cap used a single test color. It obscured political fills and lacked shared vertex heights for picking and strokes. That color is a diagnostic, not a historical claim. A conforming displaced surface would need separate draping of every feature.

Use modern shaded relief (현대 지형 음영). It modifies the brightness of existing country and land fragments only. No elevation displacement, exaggerated height or changes to pointer geometry. The neutral margins soften the transition to the rest of the world.

Verified the 538 Sabi event pin and border display at [local](terrain/pin0.08.png) and [world](terrain/pin3.png) settings. Prototype-only geometry and switches were removed.

## Layer lifecycle

The 512×512 R8 texture costs 262,144 bytes without mipmaps (243,186 bytes gzip transfer). The production browser made zero relief requests at startup and one through on/off/on. See [re-enabled layer](terrain/enabled.png). A blocked request left the ordinary globe available and showed a Korean warning. Tests simulate unsupported texture size, failed request recovery, cache reuse and disposal. CPU bytes are retained for the page. Materials keep a shared sampler reference across cached shader variants.

## Modern reference points

[Pass](https://encykorea.aks.ac.kr/Article/E0051706) uses the published approximate 36°45′N, 128°03′E reference for the area, not a particular gate. [Juhul](https://encykorea.aks.ac.kr/Article/E0019398) and the [Sobaek range](https://encykorea.aks.ac.kr/Article/E0030079) use the KMA points listed in the [inventory](terrain-routes-inventory.md), rows 152 and 107. The range has one representative label. See [mobile](terrain/forms.png). Colliding labels yield to a searched location. Checked three searches via keyboard through details and Escape at 390×844.

## Dated examples

[Records and URLs](../../data-src/trade.json) distinguish evidence for each segment from the modern reference points. The late Joseon sample is indexed to the compilation years of the gazetteer and has no preferred direction. The maritime example marks the documented departure and an intended destination. It cannot establish arrival. Check 1893/1894/1895/1896 and 1322/1323/1324. The validator rejects fabricated geometry, unknown stops, reversed or zero years and broken joins. Tests include simultaneous branches, hiatuses and the BCE/CE transition.

## Navigation

The [road](terrain/road.png) displays three approximate reference points and the [voyage](terrain/ship.png) displays two ports without connecting geometry. Opposite-mode filters hide each example. Stops closer than nine screen pixels share a symbol. Route labels use the existing marker collision list.

At 390×844, searched from 538 for the [land](terrain/land-info.png) and [sea](terrain/sea-info.png) examples. Opened Chungju and Hakata, checked their two source links and returned to each route. Explicit jumps open the [1894](terrain/land-preview.png) and [1323](terrain/sea-preview.png) previews. On advancing one year, the land sample remains visible and the sea sample disappears. The return control restored 538 and the initial camera without saving the temporary route.

## Release checks on 2026-12-16

Production Chrome using SwiftShader under /honil/. Checked all five viewports for horizontal overflow and overlap between visible geography labels, route legend and map controls. Tapped the settings button on narrow viewports and used the mouse on desktop. Escape restored focus. See [terrain only at 360×740](terrain/test-360on.png), [both at 390×844](terrain/test-390on.png), [routes only at 844×390](terrain/test-844off.png), [both at 1024×768](terrain/test-1024on.png) and [both at 1366×800](terrain/test-1366on.png). Compare [mobile off](terrain/test-390off.png) and [desktop off](terrain/test-1024off.png).

With both layers enabled, checked a country click, the [538 event pin](terrain/release-pin.png), [676 alternate theory](terrain/release-theory.png) and the pass keyboard detail with two sources. Across 1893–96 counted 0, 3, 3, 0 stops. Across 1322–24 counted 0, 2, 0. Markers are diagrammatic, without continuous route lines. No event links were inferred. Physical phones, hardware GPU memory, screen readers, Safari and Firefox remain unchecked.

### Measurement notes

Same 1894 camera, browser and 11 idle frame intervals as the [baseline](terrain-routes-inventory.md). First sample includes waiting for network idle. Each cell gives first sample and mean idle interval in milliseconds. Single runs, fresh browser contexts. Caches, software rasterization and simultaneous build load prevent reliable speedup claims.

| Viewport | Phase 11  | Phase 12 off | Both layers |
| -------- | --------- | ------------ | ----------- |
| 390×844  | 1916 / 95 | 2287 / 70    | 1432 / 62   |
| 1024×768 | 1273 / 44 | 1319 / 45    | 1386 / 48   |

At 1024×768, the two-frame observations for 1895, 1896 and 1894 were 151/100/163 ms off and 162/62/155 ms on. At 1366×800, camera 35,112,2.1, browser interception measured the end of the country picker update. Initial 475 readiness took 2771 ms off and 522 ms on (second run). Transitions to 476/480/490 took 3/3/2 ms in both runs. Average epoch 112,458 bytes over 506 epochs. These samples meet the 200 ms switch and 300 KB average targets. They do not certify hardware paint latency.

At the same world camera, 16 drag steps and 16 wheel inputs yielded median/p95 intervals of 167/233 and 167/183 ms off, 167/183 and 167/167 ms on. World navigation was slow on software rendering. The text records total 4,869 bytes before bundling. Measure again on physical devices before expanding beyond this pilot.

Local data build, typecheck, lint, formatting, 462 tests, overlay, event, geography, trade and review validators, and production build passed. Six existing overlay unsupported-share warnings remain. No historical recipes, translations of existing polity names or event records changed. Keep additional routes, exact track reconstruction, global relief and displaced terrain out of this pilot.
