# B09 Africa 1–499 CE

[B08 approval](africa-ce-islands.sha256) · [Camera inventory](1-africa-views.json) · [Segment checks](africa-ce-edges.json) · [Pixel comparison](africa-ce-pixels.json)

Use scripts/boundaries with Node 26. Run regional-views.ts --batch=1,6, atlas-server.ts --build-only and regional-atlas.ts --batch=1,6. Start at port 4259. Run regional-verify.ts --batch=1,6 and africa-ce-pixels.ts. The index, original captures, individual state plans and country, component and year references are in coverage/boundaries/1-africa/screens.

The 82 plans cover 1–499. All 3,149 parts have overviews, maximum-zoom walks and flanking views. Of 22,560 cameras, 15,579 have a separate baseline, for 38,139 captures. Reuse the same image only for identical geometry after 394. Ten fixed contacts with three longitudes per state supplement the walk. Run africa-ce-edges.mjs to reproduce both geometry hashes and check the symmetric difference of segment multisets per feature. All changed segments fall inside the five island extents. The baseline retains prior regional corrections.

## Direct checks alongside the automated run

- Year 1 [Tunisian coast before](africa-ce-106-old-256.jpg) and [after](africa-ce-106-new-256.jpg). The three islands gain coverage. The gaps on the mainland remain visible and unresolved.
- Year 1 [Maltese islands before](africa-ce-106-old-250.jpg) and [after](africa-ce-106-new-250.jpg). Gozo is distinct from Malta. The tiny Malta correction is below screen resolution.
- [Nile delta](africa-ce-106-new-241.jpg). An exposed strip and angular mainland limits remain.
- The [detached quadrilateral in 260](africa-ce-133-new-268.jpg) disappears along with the nearby component [in 261](africa-ce-134-new-252.jpg). Confirmed in the production build at zoom 0.08 and longitudes 2.57 and 3.27 in 260 and 2.57 in 261.

- The [394 baseline](africa-ce-159-old-269.jpg), [approved view](africa-ce-159-new-269.jpg) and [395 exclusion](africa-ce-160-new-262.jpg) retain the succession hold.
- Additional [delta](africa-ce-130-new-271.jpg) and [Atlantic coast](africa-ce-156-new-72.jpg) checks retain mainland gaps.

Carry the [7,809 coastal flags](africa-ce-coast.md), [25,465 inland holds](africa-ce-frontiers.md) and [island holds](africa-ce-islands.md) to B10 including the mainland opposite Djerba and repeated quadrilateral. No change of historical confidence.

## Verification

Run africa-ce-report.mjs for the [296 country and state rows](africa-ce-countries.csv). Each row counts distinct cameras for the country overview, individual components, walks and flanks. Counts across rows can share cameras. The complete inventory includes 520 year and theory references, 694,122 boundary samples and 2,460 fixed contact checks. 20,605 frames trigger the strip diagnostic, which also detects existing mainland gaps. 2,317 JPEG hashes differ, 2,313 exceed 40 levels in any channel and 2,305 trigger the interior test. The [pixel report](africa-ce-pixels.json) found no above-threshold changes outside projected rectangles padded by ten pixels for JPEG.

The first concurrent pixel pass encountered an incomplete JPEG. A fresh pass read all frames. The capture server now publishes complete frames via an exclusive hard link. Run africa-ce-loss.mjs, regional-atlas.ts --batch=1,6 --lossless on port 4260 and python3 scripts/boundaries/africa-ce-loss.py. Replay includes every changed JPEG pair plus nine transition setup pairs.

819 tests passed. Typecheck, lint, Prettier, overlay, event and review checks passed with six existing unsupportedShare warnings.

The [PNG replay](africa-ce-loss.json) reproduced all 2,317 differences and nine identical setup pairs. No RGB changes outside the five projected rectangles with two pixels of padding.
