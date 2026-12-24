# Europe B06 · Mainland, 1000–1499

[Draft](pre-europe-1000/mainland.json) · [Applications](europe-1000-mainland.csv)

Run europe-1000-mainland.mjs on the post-contact, pre-pocket fit. The scan covers European roster entries inside the continental window 17° W to 53° E and 29° N to 77° N. Padded tiles reject all gaps touching a tile edge. Keep only connected whole gaps with both land and source edges and no competing intersections. The first scan returned 38,325 observations of 1,444 distinct coordinate hashes. This includes repeated states and non-European coasts. It logged 94 failed ring assemblies separately on cache misses. These are unresolved. Never treat the automatic candidate list as evidence of ownership.

Run europe-1000-draft-mainland.mjs (new file only) to retain the following three confidence 1 display rules. No other gap is approved by this selection.

- [Naples](https://www.iris.unina.it/retrieve/e268a730-7da3-4c8f-e053-1705fe0a812c/Alfani-Sardone-Economic-Inequality.pdf#page=5). Keep mainland kingdom coverage through dynastic changes, including the period of shared monarchy. [Regional extent](https://brill.com/display/book/edcoll/9789004251830/B9789004251830_002.pdf#page=2). The same 19 coastal gaps recur in source rows 5711 and 7043, 1285–1449 and 1459–1499. Exclude the distinct source grouping 1450–1458. No island assignment. The inherited crown dates and wartime control remain uncertain.
- [Provence](https://www.archives13.fr/n/archives-anciennes/n%3A101). After the 1481 attachment to France, recover the Gulf of Fos gap only from 1482 to 1499. Keep the holes for the Orange and Comtat area. Delta and lagoon positions use modern land as a proxy. No inference of a fixed medieval shoreline.

Run europe-1000-check-mainland.mjs --preview then pocket-preview.ts. Check the entire selected part against its union with the exact digest-pinned gaps, zero loss and no added overlap, unchanged neighbours and stable state endpoints. Repeat without --preview after promotion. Stop both repairs before 1500 even on source rows ending in 1501.

## Provence follow-up

[Additional draft](pre-europe-1000/pockets.json) · [Combined checks](europe-1000-riviera.csv). The previous single-part search missed a coastal band connected to a foreign component before subtraction. Subtract all neighbouring polygons in the window and hold the western gap around Languedoc, which touches two states. The eastern gap from longitude 5.01 to 6.96 touches only France and recurs unchanged in all four states. Use the same [Provence archives](https://www.archives13.fr/n/archives-anciennes/n%3A101) and dates as for Fos. Verify the exact mask with europe-1000-diagnostic.mjs. Compare using riviera-preview.ts. Preserve the earlier approved 34 applications and record the four new ones separately in the combined ledger.
