# Europe 500–999 · B09

[Prior holds](europe-500-islands.md) · [Country ledger](europe-500-views.csv) · [State hashes](2-europe-views.json) · [Pixel counts](europe-500-pixels.json)

Use Node 26 from the repository root with the matching production data. Run the following scripts under scripts/boundaries in order. Use the default paced mode. Local Chrome runs in an isolated tab and closes on completion.

1. regional-views.ts --batch=2,5, then atlas-server.ts --build-only and regional-atlas.ts --batch=2,5 --capture.
2. regional-verify.ts --batch=2,5, europe-500-verify.ts, europe-500-report.mjs, europe-500-loss.mjs.
3. regional-atlas.ts --batch=2,5 --capture --lossless, python3 europe-500-loss.py with Pillow, then europe-500-lines.mjs.

Original JPEGs were rendered in the in-app browser at 4287, resuming after stalls. The last 87,314 images used a single renderer with 16 files per request and pauses after four frames. All files are keyed by index digest, state, mode and camera under coverage/boundaries/2-europe/screens. The baseline rolls back European islands, Italy and Iberia, Iceland omission, cuts and junctions, retaining earlier regional work. No JPEG reuse across missing frames. Renderer versions can affect antialiasing and hashes. The headless Chrome replay at 4288 targets flagged coordinates and does not establish byte equivalence across browsers.

105 states, 560 year and theory combinations, 147 IDs, 3,860 appearances, 14,085 components, 2,120,665 outline samples, 63,483 exposed window links. All 79,842 positions paired (159,684 images). 76,236 neutral flags include repeated camera views. 13,196 changed above threshold. 2,682 contacts have three angles. Bounds screening cannot certify changes inside projected boxes. All 58 flagged pixels outside those boxes lie within 0.845 pixel of a changed feature edge. One exceeds 40 on lossless replay. 56 positions across 28 states including controls, 112 PNGs, byte identical after fixing the missing terrain status element during harness disposal.

- [Calabria before](europe-500-188-old-585.jpg), [500](europe-500-188-new-585.jpg), [555](europe-500-198-new-675.jpg), [Taranto](europe-500-198-new-678.jpg). Extensive neutral strips retreat. Short interior strokes near projecting coastlines remain on both rotations. Hold the linework and exposed opposite shore. No additional territory inferred.
- [Ebro](europe-500-224-new-746.jpg). The wedge and neutral band north of the limit remain on both rotations. Keep the B06 hold.
- [710](europe-500-232-new-768.jpg) and [718](europe-500-234-new-791.jpg). Continuous purple interior. Ligurian and southern French strips and angular external borders remain unresolved.
- [Maghrib](europe-500-255-new-692.jpg). Neutral wedge near the contact remains for Africa. [Norway](europe-500-263-new-830.jpg) has unresolved fjords and islands. [Seine](europe-500-271-new-806.jpg) has a neutral gap and an angular ring. Keep these source limitations.
- Iceland [before](europe-500-262-old-814.jpg), [after](europe-500-262-new-814.jpg), [926](europe-500-281-new-804.jpg). Omission removes isolated quadrilaterals. Other settlement extent remains uncertain. [Pityusics](europe-500-283-new-761.jpg) remain separated by water.

Automated full coverage and targeted visual inspection. Carry the B06–08 evidence holds and these residuals. No historical certification or release clearance.

Single-worker suite 913 tests, typecheck, lint, formatting, overlay (six existing warnings), event and review checks passed.
