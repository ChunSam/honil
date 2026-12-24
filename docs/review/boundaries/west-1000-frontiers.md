# West Asia B07 · 1000–1499

[Source groups for all 90 IDs](west-1000-coast.md) · [Report](3-west-asia-frontiers.json) · [Both owners and diagnostics](3-west-asia-evidence.csv) · [Source adjacency exceptions](3-west-asia-source.csv)

Run regional-frontiers.ts, frontier-evidence.ts and frontier-source.ts under scripts/boundaries with --batch=3,4. Each ledger position in coverage/boundaries/3-west-asia/frontiers.json joins an owner and study key to the source row and both endpoints. Cross-check 558 [original rows](https://github.com/Seshat-Global-History-Databank/cliopatria/blob/04b4e06bb4cce4f4834a057efbd23d4453619256/cliopatria.geojson.zip) on the input TopoJSON grid. All 77,284 references match adjacent original vertices. 16,248 reversed pairs across 274 combinations have identical endpoints. 792 junction occurrences. No skipped source bends found. This check establishes source fidelity only. It cannot corroborate the source's historical precision.

Retain 69,265 precision holds and 8,019 offshore references. 241 diagnostic groups cover 3,214 long and 291 step uses, including 2,938 and 286 respectively on land. No additional dated vertices established, no inland redraw credited. Keep accuracy fields null. The table applies to all 217 owner and queue combinations on both sides of each indexed segment. Queue names follow midpoint rules and can extend beyond the named physical region.

| Queue       | Owners |  Uses | Long | Step |
| ----------- | -----: | ----: | ---: | ---: |
| red         |     18 | 12136 |  609 |  208 |
| gulf        |     28 | 16241 |  633 |   20 |
| caspian     |     32 |  5087 |  209 |   61 |
| levant      |     25 |  9269 |  183 |    0 |
| mesopotamia |     21 |  4691 |  281 |    0 |
| anatolia    |     34 |  5929 |  528 |    0 |
| black       |     37 | 16240 |  719 |    2 |
| aegean      |     22 |  7691 |   52 |    0 |

## Evidence limits

- Mesopotamia and eastern Iran. The longest land chord (325.580 km, state 322, arc 5082) connects 56.09 E, 35.45 N to 59.46 E, 34.49 N on the Q63134381 and Q12557 interface. [Khwarazmshahs](https://www.iranicaonline.org/articles/khwarazmshah/iii-the-line-of-anustigin/) and [Jalal al-Din](https://www.iranicaonline.org/articles/jalal-al-din-kvarazmsahi-mengbirni/) leave both the 1227–1235 interval and intermediate control uncertain. Preserve this timing flag for B08. Do not project the Tigris or Euphrates onto this queue.
- Gulf and Arabian interior. The largest step (49.887 km in 1000) joins Q273874 and Q249578. [Buyids](https://www.iranicaonline.org/articles/buyids/) and [Ghaznavids](https://www.iranicaonline.org/articles/ghaznavids/) describe regional control without this corner. The identical 295.383 km desert chord on Q2132267 and Q2342941 in different centuries needs separate support. [Yemen](https://isamveri.org/pdfdkm/17/DKM170322d.pdf#page=2) and port evidence do not identify a surveyed straight line.
- Red Sea. [Medieval Ethiopia](https://www.cambridge.org/core/journals/antiquity/article/archaeology-of-complexity-and-cosmopolitanism-in-medieval-ethiopia-an-introduction/4F3CD1227F4A53E7732F4DAD9BE21F30) and [Nubia](https://academic.oup.com/edited-volume/35472/chapter-abstract/303803676) cannot fix the 263.409 km Ethiopian margin or the Nile valley steps. Carry both to Africa. Do not interpolate settlement evidence across the highlands.
- Black Sea, Anatolia and Aegean. The 260.594 km east-west Q975405 and Q12544 contact in 1188 remains uncertain. [Seljuq frontier](https://www.cambridge.org/core/books/abs/islamicbyzantine-border-in-history/islamicbyzantine-frontier-in-seljuq-anatolia/299784A153D5AF6CC8FA06DACBA69E70) and [later Turkmen frontier](https://www.tandfonline.com/doi/abs/10.1080/09503110.2014.956476) do not support an exact pass or river line. Cross-check the previously corrected Thrace and Argos contacts again in Europe.
- Caspian and Caucasus. [Dvin](https://www.iranicaonline.org/articles/dvin/) and [Ganja](https://www.iranicaonline.org/articles/ganja/) supply urban controls only. Preserve the 43.155 km Georgian and Seljuk step from 1139 for additional evidence on the adjoining upland. Keep the [Central Asian holds](central-1000-frontiers.md).
- Levant. Retain the [Crusader states evidence limits](west-1000-coast.md) on both sides of each contact. No dated riverbank or mountain divide could be verified between the controlled places.
