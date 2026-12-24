# B09 Southeast Asia 1–499 CE

[Input](sea-ce-islands.sha256) · [Frame ledger hashes](1-southeast-asia-views.json) · [JPEG comparisons](sea-ce-pixels.json) · [Lossless checks](sea-ce-loss.json) · [Projected distances](sea-ce-distances.json)

Run regional-views.ts --batch=1,1 then atlas-server.ts --build-only and regional-atlas.ts --batch=1,1 in scripts/boundaries. Start in the browser on 4243. A fresh tab resumed at 16,369. Run regional-verify.ts --batch=1,1 and sea-ce-pixels.ts. The old scene omits only the new junctions and Gupta cuts. Restore row metadata for the hash. The 82 states include 520 year and choice references, 364 country occurrences, 758 parts, 314,137 samples and 3,085 exposure references. Of 10,843 cameras, 8,874 have both versions. The remaining 1,969 have identical scene hashes. All 19,717 JPEGs were checked. The neutral strip detector flagged 8,294 current images, including the provisional gaps from B06 and B08.

1,194 pairs differ in bytes. 108 pairs exceed a 40-level colour difference, 17 with interior flags. The 378 targeted frames include 18 Gupta contacts. Run sea-ce-loss.mjs then regional-atlas.ts --batch=1,1 --lossless on 4244 and start in the browser. Run sea-ce-loss.py and sea-ce-lines.mjs against the 176 PNGs in coverage/boundaries/sea-lossless/screens. Of 70 off-target pixels at three recurring positions, five still exceed 40 losslessly. All 70 fall within 0.864 px of an outline. Retain the one-pixel stroke intensity issue for B11.

- [207 junction](sea-ce-128-new-104.jpg). The seven documented original holes stay open. The micro-overlaps are smaller than a pixel.
- 347 Pallava [before](sea-ce-148-old-145.jpg) and [after](sea-ce-148-new-145.jpg). All three lossless views show a change of five or six pixels above threshold.
- 476 Maitraka [before](sea-ce-181-old-169.jpg), [after](sea-ce-181-new-169.jpg) and [480 flank](sea-ce-185-new-170.jpg). The narrow change reaches only 39 levels in the east flank. Direct intersection and union tests in B08 verify the geometry. Pending coastal strips in both Indian views go to South Asia. No conclusion on actual historical possession.
