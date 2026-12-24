# Europe 500–999 · B08

[Previous review](europe-500-frontiers.sha256) · [Before](pre-pityusic/2-europe-census.csv) · [After](2-europe-census.csv) · [Seven proposals](europe-500-pityusic.md) · [Contacts](europe-500-contacts.json)

## Coverage

Use the west and south bounds in the census to select one geographical note per part, in order. Full coverage remains historically unverified. No ocean area is assigned. Carry the B06 evidence by owner for all partial and shared claims.

- South ≥55°, west ≥5° (700). [Swedish History Museum](https://historiska.se/en/explore-history/history-hub/who-were-the-vikings/) and [Denmark](https://danmarkshistorien.lex.dk/Vikingetiden%2C_ca._800-1050) do not justify treating all small islands as dependencies. Preserve the competing Baltic and skerry claims. Gotland retains partial coverage.
- Other south ≥55° (113). [Faroes settlement](https://archaeology.org/news/2024/11/25/origins-of-faroe-island-viking-settlers-examined/) and [Northern Isles campaigns](https://iaas-vserver.english.cam.ac.uk/publications/quaestio/back-issues/Quaestio-13.pdf#page=11) cannot resolve annual political authority. See the [Iceland omission](europe-500-iceland.md) for the correction of an anomalous West Frankish label.
- Remaining south ≥46°, west <18° (81). [Irish bases](https://historyireland.com/the-longphort-phenomenon-in-early-christian-and-viking-ireland/) do not imply whole-island control. Britain has multiple claims in every state. Keep adjacent islands, estuaries and disputed contacts distinct.
- Remaining south <46°, west <8° (26). [Ibiza material evidence](https://diposit.ub.edu/server/api/core/bitstreams/8c763f6d-d04a-4ca3-b6ad-4e3f2e64c743/content#page=3) complements the linked Balearic chronology. Do not infer uninterrupted rule over Formentera from Ibiza. Preserve all B06 and B08 transition exclusions.
- Remaining south <46°, west <20° (102). [Dalmatian coastal ties](https://hrcak.srce.hr/file/476786#page=2) and the Italian successor histories leave lagoon land, outlying islands and changing dependencies unresolved.
- All remaining (75). Retain the Aegean and Black Sea holds from [Europe](europe-500-coast.md) and [West Asia](west-500-islands.md). Administrative association and navigation do not define precise island frontiers.

## Verification

The initial regional-islands assertion rejected 111 duplicate fills. Run europe-500-contacts.mjs against the preserved inputs, compare its node output with src/data/europe-500-contacts.json, and verify the two preview ledgers after promotion. Archive the B06/B07 outputs under pre-pityusic, replay europe-500.ts and install the replay in 2-europe. Run pityusic-audit.mjs then regional-ledger.ts, regional-frontiers.ts, frontier-evidence.ts, regional-islands.ts and regional-census.ts with --batch=2,5. The frontier evidence CSV remains byte-identical.

214,830 window comparisons include 54 Ibiza completions, 13 separate Formentera additions and 61 occurrences of a same-owner Gotland contact (v193–253). The initial strict comparison caught the latter. Verify exactly 0.000070402385 km² less fill per state, unchanged owner, maximum and zero duplicate, and coastal differences under 0.15 m. All other windows must be identical. Frankish row pairs in 710 and 718 span v232–235. The test selects the correct year from the source epoch and verifies all eight shared edges per state are absent from both visible paths, with every remaining exterior retained. Check visually at B09.

## Second replay and residuals

Archive the first replay under pre-iceland. The second full replay uses iceland-check.mjs, europe-500.ts, iceland-audit.mjs and the same five regional commands. For an earlier comparison use its archived output as the current input in an isolated checkout. The second comparison permits component removals only for the exact West Frankish suffixes. All 214,830 windows checked. Only 20 Iceland windows changed, with no reassignment. There are 76 empty and 29 partial Iceland states, zero multiple claims. The continental frontier evidence CSV is unchanged again. Compare approved manifests using the archived files for earlier stages. Tests before the Iceland correction are archived as text. Norway is tested on its two rows because Maghreb cuts are also active in 865–870. At 886 the West Frankish test now checks the three omitted components in addition to the four retained parts.

The final [report](2-europe-islands.json) covers 1,097 physical parts × 105 states = 115,185 observations, including 98,349 empty, 13,233 partial and 3,603 full unverified. Retain 14,085 display components, 22,414 candidate comparisons, 18 theory switches, 408 suppressed occurrences with source links and zero unresolved overlaps or transfers. The smallest displayed part is 6.5886 km². Historical holds continue. Manual preview samples are listed in the [log](log.md). Review production screens at B09.
