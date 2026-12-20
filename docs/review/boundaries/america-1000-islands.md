# B08 North America and Caribbean, 1000–1499

[Frontiers](america-1000-frontiers.md) · [Initial islands](3-north-america-caribbean-islands.json) · [Replay](3-north-america-caribbean-replay-islands.json) · [Census](3-north-america-caribbean-replay-census.csv)

Checked 841 components, 482 candidate pairs, zero conflicts, switches or transfers. All 20 Kalmar suppressions match the European register. For 1,540 islands over 69 states the 106,260 observations include 105,294 empty, 610 partial and 356 full-unverified. [Cozumel](cozumel.md) alone changed from partial to full in 11 states. Keep uncertainty over political authority even where the modern island is fully painted.

- Retain 18 and the Greenland group 32, 238, 239, 1743, 1750, 1893, 1899, 6759, 6760, 6762, 6763. [Site evidence](america-1000-coast.md) cannot resolve settlement limits or administrative succession. Do not interpret shrinking footprints or disappearance after 1428 as dated withdrawals.
- Keep [St Lawrence](america-1000-coast.md) 532 and 2345 and [Hispaniola](america-1000-coast.md) 33 unresolved. Recheck the 1497 source transition across 1500 at B10, alongside Cozumel.
- Retain 1616, 3238, 4971, 4972, 4976, 5026 per [Belize and Yucatán research](america-500-islands.md). Independent island boundaries remain unknown. No extrapolation to the 1,518 untouched islands. Classic Veracruz has 15 single-part states followed by 15 two-part states sharing one original and displayed point. Preserve contact without bridging the lagoon.

Run regional-islands.ts and regional-census.ts --batch=3,7 then cozumel-check.mjs, cozumel-replay.ts, cozumel-audit.mjs and cozumel-windows.mjs after promotion. Only 11 windows changed, 1,888 flags remain. Repeat regional-frontiers.ts, frontier-evidence.ts, frontier-source.ts, regional-islands.ts and regional-census.ts with --batch=3,7 --island-replay then america-1000-parts.mjs. B07 files identical and approval reconfirmed by na3_07_review. Nine frontier and ten island tests passed. Full suite 1,022 passed, build and validation passed with existing warnings. Public files identical, 495 approved, zero drafts. B09 uses the replay.
