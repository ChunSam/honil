# Phase 11 geography review

Local review on 2026-12-16. See the [Phase 10 baseline and source inventory](geography-inventory.md). Human review of the Korean names and historical interpretation is still requested. No overlay, event, theory or ownership records changed.

## Pilot evidence

| Display                            | Date evidence                                                                                                                | Location evidence                                                                                                                                       |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 웅진 in 475–537                    | [Move in 475](https://encykorea.aks.ac.kr/Article/E0071958) and [move in 538](https://encykorea.aks.ac.kr/Article/E0071959)  | [Modern identification](https://encykorea.aks.ac.kr/Article/E0071959), [Gongju reference point](https://ungegn.un.org/dashboard/cities/details?id=2596) |
| 사비 in 538–660                    | [Move to Sabi](https://encykorea.aks.ac.kr/Article/E0071959) and [fall in 660](https://encykorea.aks.ac.kr/Article/E0022364) | [Modern identification](https://encykorea.aks.ac.kr/Article/E0071959), [cached Buyeo point](https://www.wikidata.org/wiki/Q491098#P625)                 |
| 웅천주 in 686–756, 웅주 in 757–758 | [Administrative change and continuing use of both names](https://encykorea.aks.ac.kr/Article/E0040561)                       | [Gongju municipal history](https://encykorea.aks.ac.kr/Article/E0004485) and the same modern point                                                      |

Years are inclusive. The move year shows the destination. The fall year shows the last capital. The 758 cutoff limits the sample and makes no assertion about a later name change. All points are modern references. No palace position or historical administrative extent is inferred. Place details link directly to the evidence. The other four locations in [cities.json](../../data-src/cities.json) provide modern context only.

[River selection](../../data-src/rivers.json) uses 35 separate parts for ten rivers. Each pair identifies a zero-based source row and river number. The pinned [Natural Earth file](https://raw.githubusercontent.com/nvkelso/natural-earth-vector/ca96624a56bd078437bca8184e78163e5039ad19/geojson/ne_10m_rivers_lake_centerlines.geojson) supplies modern linework. No cross-gap joins or historical channel reconstruction. The Han start and Namhan end coincide at 127.183116, 37.580268. Coverage of branches, headwaters and outlets is incomplete. Simplification and the existing coarse coastline can differ at the shore. The geometry does not participate in polity hits.

## Browser review

Headless Chrome 159.0.8154.59 using SwiftShader. The following screenshots come from a production preview under `/honil/`.

- Compare [537](geography/pilot537.png) and [538](geography/pilot538.png) at camera 36.4,127,0.08. The star moves. Compare [756](geography/pilot756.png) and [757](geography/pilot757.png) with cities enabled. Also checked 475, 476, 539, 660, 661 and 758. Tested 1 BCE ↔ 1 CE without zero.
- Checked [settings](geography/pilot-settings.png), reset, keyboard focus return, Escape, storage denial, the [475 event at 476](geography/event476.png), sea toggle with Dokdo and pin retained, country selection near the Han, and [676 theory switching](geography/theory676.png).
- Checked 360×740, 390×844, 844×390, 1024×768 and 1366×800. Verified nonoverlapping visible geography targets at local zoom, far-side culling, regional view and altitude endpoints 0.08 and 3. Cities and river names appear at local zoom subject to available space. The selected search result has priority. A star, dot and accessible text distinguish capitals and cities.
- Located all ten rivers and six cities in the production preview. See [mobile map](geography/mobile538.png) and [Sabi sources](geography/mobile-sabi.png).
- Searched decomposed Hangul with spaces, selected a place by touch, opened evidence by keyboard, compared historical and modern names and used the explicit 538 jump. Confirmed hidden-layer search leaves preferences intact. Aborted the geography request and confirmed the sea control, existing search and events remain available.
- No physical phone, hardware GPU, screen reader, Safari or Firefox test. No exhaustive sweep of every year, river course, language alias, rotation, event and theory combination.

## Timing

Vite development server, 1366×800, 475 at camera 35,112,2.1. As in the inventory, instrumented after the country list update via browser interception. Ran once per configuration in order, seas on in both. The second navigation may benefit from warm caches. First map state precedes optional geography. The 506 epoch files still average 112,417 bytes. The optional geography JSON adds 155,984 bytes, 53,073 with gzip, loaded once per page.

| Measurement (ms)                    |    Phase 10 | New layers off | New layers on |
| ----------------------------------- | ----------: | -------------: | ------------: |
| First map state                     |        2496 |         1359.5 |         603.3 |
| 476 state / frame observation       |  3.2 / 89.9 |    3.4 / 113.4 |    3.2 / 22.9 |
| 480 state / frame observation       | 3.0 / 129.4 |    3.3 / 109.1 |   2.1 / 148.8 |
| 490 state / frame observation       | 1.8 / 243.9 |    1.9 / 118.0 |   2.0 / 133.9 |
| Drag median / p95                   | 66.7 / 83.3 |   66.7 / 100.0 |  83.3 / 100.0 |
| Wheel median / p95                  | 66.7 / 83.4 |    66.7 / 83.4 |  83.4 / 100.0 |
| Local idle mean, 537 at 37,127,0.08 |           — |          100.1 |         117.0 |

Slider input used year minus one, sampled through two frame callbacks. Drag used 24 four-pixel steps, wheel used 24 events of −20 pixels. Samples cover 23 drag and 71 wheel intervals each. Local idle sampled 25 frames. Software rendering slowed with layers enabled. All sampled new transitions stayed below 200 ms, but frame callbacks cannot certify display latency. Repeat on physical hardware before claiming a sustained performance improvement.

## Yalu mouth and depth follow-up

The original river stops at 124.370209, 40.098253, about 21 m from the head of the inlet in the [pinned Natural Earth 1:10m coastline](https://raw.githubusercontent.com/nvkelso/natural-earth-vector/ca96624a56bd078437bca8184e78163e5039ad19/geojson/ne_10m_coastline.geojson). Both the 1:110m land outline and the 538 state mesh cover that inlet. The river layer now fills the inlet using coastline row 278, vertices 4319–4361 inclusive, snapping the nearest bank vertex to the river endpoint within a 30 m tolerance. The seaward closure falls north of island row 3849. This modern visual patch does not change river centerlines, country geometry or click targets.

At a camera altitude of 0.08, the height gap between ordinary country caps and paths fell from 0.004 to 0.00032 globe radii. Smaller facets limit chord error, and the camera near plane preserves depth precision. Checked the [538 production preview](geography/yalu/538.png) around 39.482941, 125.073950 in 538 with max zoom, drags in both directions, zoom out and zoom in. The channel stayed connected. Also inspected 676 and 1431. Other coastlines and the full year range were not individually rechecked. Modern rivers can diverge from historical and simplified borders.

The preceding screenshots and timing table predate this adjustment. The updated geography file is 157,179 bytes (53,482 gzipped). The finer polygon mesh has not been benchmarked on physical mobile hardware.

## Coast and river alignment

This follow-up supersedes the pilot's 1:110m land, Yalu-only patch and regional simplification settings. The [1:10m land](https://raw.githubusercontent.com/nvkelso/natural-earth-vector/ca96624a56bd078437bca8184e78163e5039ad19/geojson/ne_10m_land.geojson) and [river centerlines](https://raw.githubusercontent.com/nvkelso/natural-earth-vector/ca96624a56bd078437bca8184e78163e5039ad19/geojson/ne_10m_rivers_lake_centerlines.geojson) come from the same Natural Earth commit. Mapshaper simplifies the global background at 6 km. When rivers are visible, the display also uses the original coastline around nine estuaries, tiled at 0.5° to bound chord error. Islands remain holes in water. Modern coastal water covers any underlying historical fill and blocks pointer hits there. Hiding rivers restores the historical fills. The stored polity polygons and overlay recipes are unchanged.

The 35 existing parts retain their source coordinates. Rows 300 and 315 extend the Nile through Rosetta and Damietta. Row 228 extends the Rhine through the Waal. The two Waal reaches share a channel with the Maas, row 1338 part 1 from vertex 13 through 7 inclusive. Its two endpoints exactly match the Waal reaches. No arbitrary interior gap is bridged. The Namhan joins the Han inland.

The regional tolerance fell from 0.025° to 0.003°. The path-to-country offset fell from 0.00032 to 0.00019 globe radii. At altitude 0.08 and 400 px from center, the projection test bounds the difference at 1.1 px. Short outlet links are display approximations. They use nearby bank points within per-outlet bounds and are disclosed in river details. The largest is about 7.6 km at the Yellow River. These connections and modern deltas have no historical dating.

Production preview images for 538 show [Nakdong](geography/outlets/korea/538.png), [Han and Namhan](geography/outlets/han/538.png), [Yalu](geography/outlets/yalu/538.png), [Yellow](geography/outlets/yellow/538.png), [Yangtze](geography/outlets/yangtze/538.png), [Nile](geography/outlets/nile/538.png), [Rhine](geography/outlets/rhine/538.png), [Mississippi](geography/outlets/mississippi/538.png) and [Amazon](geography/outlets/amazonas/538.png). Natural Earth physical data is public domain. See [credits](../licenses.md) for the historical boundaries. The outlet tests check both line scales. The projection and raycast tests cover depth ordering, visible water, hidden water and an island. Coast detail beyond these regions, physical mobile performance and all historical years have not been visually audited.

## Worldwide coastline

This replaces the nine local coastal patches described above. The globe now uses modern Natural Earth 1:10m land in every year, even with rivers hidden. The 6 km simplified overview stays visible while detailed tiles load or if a request fails. Zooming in loads the original outline for visible regions. The renderer cancels obsolete requests and reuses recent meshes.

The build partitions the globe into 648 ten-degree tiles. The 379 mixed tiles carry additional detail. Within these tiles the build checks that land and water triangles together cover each mixed half-degree cell. Water masks historical fills and blocks selection underneath. Unassigned islands and coastal strips retain the neutral land color. No polity boundaries or historical claims were extrapolated to the modern shore.

1814 production samples include the [globe](world-coast/world/1814.png), [Korea](world-coast/korea/1814.png), [Japan](world-coast/japan/1814.png), [Norway](world-coast/norway/1814.png), [Greece](world-coast/greece/1814.png), [Chile](world-coast/chile/1814.png), [Fiji across the date line](world-coast/fiji/1814.png) and [Alaska](world-coast/alaska/1814.png).

### Outlet alignment at both zoom levels

The overview preserves the original coastline vertices in the nine outlet regions. This closes gaps of about 1,735 m at the Amazon and 172 m at the Nakdong without moving either river. Tests now check the ten downstream endpoints against both sets of water triangles. The Namhan joins the Han inland.

The globe omits vertical polygon walls and draws the ocean above both polygon strokes and border paths. Compare the Nakdong in 1790 [before](world-coast/outlets/nakdong-before.png) and [after](world-coast/outlets/nakdong-after.png). The [Amazon overview](world-coast/outlets/amazon-overview.png) and [detail](world-coast/outlets/amazon-detail.png) show the same outlet.
