# B09 · Central and North Asia 1000–1499

[Prior gate](central-1000-islands.md) · [Country register](central-1000-countries.csv) · [Capture digests](3-central-north-asia-views.json) · [Pixel tests](central-1000-pixels.json).

Run regional-views.ts --batch=3,3, atlas-server.ts --build-only, regional-atlas.ts --batch=3,3 --capture, regional-verify.ts --batch=3,3, central-1000-report.mjs --batch=3,3 and central-1000-pixels.ts --batch=3,3. Then run central-1000-loss.mjs, regional-atlas.ts --batch=3,3 --lossless --capture, central-1000-loss.py and central-1000-lines.mjs. Use state-mode-camera.jpg inside the index digest folder under coverage/boundaries/3-central-north-asia/screens. The country ledger links to countries.json for overview, flank, maximum zoom and perimeter cameras.

500 years in 69 states. 59 IDs, 842 country occurrences, 1,716 parts and 958,016 sampled positions. 19,602 comparisons from 19,956 JPEGs. Only state 358 changed. Identical inputs share one frame elsewhere. 1,107 targeted camera checks include the Caspian and Arctic holds. Retain 10,661 neutral strip flags and 5,994 window exposures.

The [old](central-1000-358-old-346.jpg) and [new](central-1000-358-new-346.jpg) Tver center look alike. Tver was already painted on top. The [underlying fill](tver-preview.md) now has a matching hole. The atlas includes nine close Tver directions. 39 comparison hashes differed, seven frames crossed the JPEG threshold. Recheck seven outside sample locations and all nine targeted views with 32 PNGs. Nine additional pixels exceeded 40 in the targeted PNGs. All 16 samples fall within 0.88 px of projected edges. Carry edge contrast to B11. Keep Tver timing and Europe checks open. No historical precision credited.

988 tests passed. The first format check caught unformatted pixel output. The generator now formats the report.
