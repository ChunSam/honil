# Phase 13 coverage audit

Baseline d34ac09. The 106 event records reference 64 unique Wikidata points. The display buckets contain 54 east, 48 west and only four other entries. They describe editorial context, not geographic continents. There are no entries in 1–300 CE. Korean coverage jumps from 958 to 1170 and 1446 to 1592. The last east entry is 1988. The four other entries end in 762. Target early China, historical institutions and culture in Korea and Japan, plus locally framed independence and civic milestones outside Europe. This is a sample, not an exhaustive chronology.

The country panel currently displays source spans and evidence, without a separate account of origins or capitals. Use stable entity IDs for six Korean profiles. Keep source spans, historical dates and disputed borders distinct. Existing geography has limited capital markers for Baekje. Do not infer capital dates from a marker. The overlap ledger contains 2,058 data rows including retained overlaps. Audit shared vertices and existing interpretations before proposing corrections.

Baseline event validation succeeded. Event panel, nearby-event and shared-border suites passed 17 tests. Each batch must retain the two-to-three sentence rule, unique IDs, source URLs, Earth P625 validation, inclusive comparison window and search. Keep editorial review distinct from independent technical review.

## Korean history

Added six records, from Gukjagam to the first constitution. The two Kaesong references and four Seoul references use existing city coordinates. Pins indicate the city in context, not a building. Event validation passed with 112 records. The three event suites passed 21 tests.

## East Asia

Added five events across China and Japan, including 25 CE and the approximate 148 CE translation milestone. The Luoyang reference is Q187136. Validated 117 events and passed 26 focused tests.

## Regional coverage

Seven new points in Africa, Latin America, Oceania and Southeast Asia. Bandung is in the east column. The other six use the other group. The resulting distribution is 66 east, 48 west and 10 other, with 72 distinct P625 references. Validated 124 events and passed 33 focused tests.

## Country profiles

Six Korean accounts with 18 encyclopedia links. Unified Silla shows the history of Silla as a whole. The Three Kingdoms use traditional dates. The Joseon heading ends with the change of name in 1897 and the account notes the dynasty continued to 1910. The map spans remain visible. Checked 41 tests and type checking, then selected the three kingdoms and Gaya at 538, Balhae and Unified Silla at 820, Goryeo at 1170 and Joseon at 1790 in Chrome. Gaya hid the previous profile. [Desktop example](phase13/baekje.png) · [Mobile example](phase13/silla.png).

## Error review

Scanned all 506 base epochs by entity ID. Goguryeo spans 36 BCE–681 CE, Baekje 347–660, Silla 378–681 followed by Unified Silla 682–935, Balhae 705–925, Goryeo 922–1259 and 1363–1394, Joseon 1395–1897. These are source records. Reviewed overlays can replace them, including the 1392 Joseon transition. The panel flags the Goryeo gap. The Balhae capital chronology now follows the article on Donggyeong Yongwonbu.

Validated all 124 pins against the cached P625 data. Closed a Korean citation validation gap for Cheorwon, Gumi and the founding of Balhae near Dunhua. The new cases failed before the fix. All 59 focused tests passed. The 21 overlays passed validation with six existing unsupported-boundary warnings. No territorial edits. Running `node scripts/remaining/check-junctions.ts` found no overlaps above 0.000001 km² across 535 epoch and theory combinations inside 125–130° E, 33–38.5° N. This check makes no claim about the rest of the globe.

## Source checks

Compared all 106 existing records with the baseline. No edits. The [18 additions](phase13-events.md) use 13 points and 30 distinct references. Checked the years, city references, summaries and links against the review sheet. Verified all 18 profile article titles. The event validator and 53 focused tests passed.

The first HTTP check returned 23 event documents directly, including the Brazilian statistics institute PDF. The Met essay, two World History Encyclopedia pages, both New Zealand sources and UNESCO presented automated access restrictions. Their content was available through web research. Accra's city page timed out, so the Ghana entry now cites the [memorial park](https://knmp.gov.gh/new/restoring-status-at-kwame-nkrumah-memorial-park-govt-earmarks-3m-for-rehabilitation-to-boost-tourism-in-ghana/) itself for the location. Direct retrieval confirmed its account. No event wording changed. The human approval gate remains separate.

[1170 Goryeo gap notice](phase13/goryeo.png). In Chrome the year 1300 did not return a Goryeo country hit.

## Regression

Node 26.12.1. Rebuilt data and the production site at `/honil/`. All 491 tests in 56 files passed. Type checking, lint, formatting and diff checks passed. Validators covered 124 events, 21 overlays, 10 rivers and two trade routes. The six boundary warnings described above remain.

Headless Chrome with SwiftShader at 1366 × 850 and 390 × 844. Searched all 18 additions in both sizes. For each hit checked the visible pin near map center, year, title, location, summary, source links and panel width. Rechecked all six profiles and the Unified Silla alias on desktop, including the switch to Gaya. The mobile profile check covered Unified Silla and scrolling to its sources. [Ghana desktop](phase13/event-1957.png) · [Mandela mobile](phase13/event-1994.png). Other viewports, physical phones, Safari, Firefox and screen readers were not tested for this change.

Independent review approved steps 13-1 through 13-7 before the next step began. Step 13-8 received final technical approval after the reviewer independently reran all 491 tests. The user approved all 18 additions on 2026-12-16. The approved sheet matches the event data.
