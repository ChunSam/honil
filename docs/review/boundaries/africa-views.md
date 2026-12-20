# B09 · Africa BCE

[Island ledger](africa-islands.md) · [Gozo amendment](gozo.md) · [coast evidence](africa-coast.md) · [inland evidence](africa-frontiers.md) · [previous camera code](pre-africa-camera.patch).

With Node 26 run regional-views.ts --batch=0,6, atlas-server.ts --build-only and regional-atlas.ts --batch=0,6 under scripts/boundaries. Start at http://127.0.0.1:4236/. Resume in a new tab if the WebGL context stalls. Run regional-verify.ts --batch=0,6 and africa-verify.ts after capture, or use --follow during capture. Each before frame removes only the nine eastern Mediterranean, Malta and Gozo rules. Retain all six older Roman main-island marks. Unchanged states reuse the same frame.

## Area reconciliation

Run africa-area.ts. All 135 direct land-minus-render differences are empty. The 38 earlier Malta partial flags and 59 earlier West Asia area discrepancies remain in their original ledgers. Repeating the equal-area integration after subdividing segments at most 0.0002 degrees apart reduces all discrepancies below 0.001 m². The second intersection on Cyprus produces an apparent 86.25 m² symmetric difference at coarse spacing, below 0.001 m² with the same subdivision. No geometry edits were made to remove numerical flags.

| Main island | Cases | Largest initial absolute area difference in m² |
| ----------- | ----: | ---------------------------------------------: |
| Cyprus      |    46 |                                        330.862 |
| Crete       |    13 |                                        117.646 |
| Malta       |    38 |                                          6.250 |
| Gozo        |    38 |                                         <0.001 |

## Samples and limits

- [Early Egypt](africa-0-new-0.jpg) retains the schematic Nile corridor. [Delta at 1600 BCE](africa-12-new-0.jpg) shows the unresolved three-way contact. Neither supports a precise frontier claim.
- [Cyprus before](africa-50-old-223.jpg) and [after](africa-50-new-223.jpg) at 291 BCE show the restored western coast. The neutral strip on the mainland remains.
- [Gozo before](africa-68-old-273.jpg) and [after](africa-68-new-273.jpg) at 216 BCE show the added component. Comino and the south coast of Sicily in this earlier state remain separate evidence questions. Use the [vector close-up](pre-malta/preview.png) for Malta's small correction.
- [Crete before](africa-89-old-240.jpg) and [after](africa-89-new-240.jpg) at 66 BCE show the coast following the island instead of the previous straight segments. The neighbouring mainland gaps remain visible.

## Coverage

[State summary](0-africa-views.json) and [pixel audit](africa-pixels.json) cover 106 states and 3,016 year and theory references. All 487 country occurrences, 4,000 components, 541,676 samples and 7,901 repeated exposure flags are linked to the plans. 21,667 current and 14,418 earlier images were checked. 20,435 current views triggered strip diagnostics, which include unassigned land. Of 1,876 changed views, none exceeded the pixel threshold outside the applicable projected rectangles. All 135 contact triplets show changes in all three directions. Nearby islands can share a frame. Pixel changes alone do not prove a particular subpixel correction. Retain all unresolved historical holds and the earlier B11 rendering checks.
