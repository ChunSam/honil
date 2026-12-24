# Africa 500–999 · B08

[Prior](africa-500-frontiers.md) · [Initial](2-africa-census.csv) · [Updated](2-africa-replay-census.csv) · [Djerba](djerba-500.md) · [Camera replay](africa-500-regression.json)

Run regional-islands.ts and regional-census.ts with --batch=2,6 before adding Djerba. The earlier reports remain frozen. The [216 legacy pairs](../full-border-overlaps.csv) contain none of these 24 IDs. Check smaller overlaps independently. The six overlay evidence warnings remain open, including Joseon 1595/1636, Japanese rule 1910, Soviet and US zones 1946 outside this period, and Goguryeo under its East Asian review. No allocation by proximity.

After promotion run djerba-500-check.mjs and africa-500.ts. For 2,6 and 2,5 use --island-replay with regional-frontiers.ts, frontier-evidence.ts, regional-islands.ts and regional-census.ts. For 2,4 use regional-frontiers.ts and regional-islands.ts with the same flag. Retain the prior European coastal replay for Gozo and the West Asian coast ledger for its own unchanged windows. Run djerba-500-audit.mjs. The file name suffix -replay distinguishes updated island and component results. B09 must read the African replay.

## Findings

- 148 physical islands × 105 states = 15,540 observations. After 14 additions, 14,937 empty, 107 partial, 496 full but historically unverified. 4,502 components, 8,637 candidate pairs, 18 switches, zero suppressed records, conflicts or transfers. The 9,258 exposure flags remain.
- European component replay adds 69 Gozo and 14 Djerba occurrences. Only the Malta component changes in place. The difference of two projected whole areas is 1,365.86 m² versus 1,368.05 m² for the separately clipped gap. Projection of clipped vertices affects straight segments. Exact union and symmetric difference checks in africa-500-check.mjs govern the accepted shape. The original West Asian comparison predates the European island work. Its 69 Malta components match the pre-change European ones. All Byzantine components in the affected states agree between current West Asian and European replays. Only Gozo changes among European physical island records. No West Asian physical island changes.
- Build the production bundle and atlas-server.ts --build-only. Run africa-500-regression.mjs then regional-atlas.ts --batch=2,6 --africa-regression --lossless --capture and python3 africa-500-pixels.py. The 10,644 PNG pairs include 705 detail checks, 97 transition controls and nearby cameras from six regional plans. All detail views change. No pixel residual outside padded projected island bounds. This checks side effects only. It cannot certify the contents of the bounds.

## Holds by census bounds, first match

1. South ≥30° (29). Preserve [B06 holds](africa-500-coast.md) on Malta, Crete and Cyprus, the Rif islets and the delta. [Kerkennah geography](https://www.um.edu.mt/library/oar/bitstream/123456789/37222/1/Three_for_the_price_of_one.PDF#page=1) and [port networks](https://books.openedition.org/pup/pdf/13842#page=14) cannot assign Gharbi or Chergui to a specific power continuously. Keep both open, with all Djerba intervals outside the approved mask.
2. Remaining west <10° (49). [Canary settlement](https://link.springer.com/article/10.1007/s00334-023-00920-6) and [São Tomé](https://eve.fcsh.unl.pt/en/places/sao-tome-island) do not justify continental dependency. Keep Atlantic and Gulf of Guinea islands open. Empty rendering does not imply uninhabited.
3. Remaining south ≥12° (2). [Red Sea trade](https://oi.uchicago.edu/sites/default/files/uploads/shared/docs/ksburke_dissertation.pdf#page=32) cannot establish control of offshore islands. Retain existing nominal fills including 1441 with uncertainty.
4. Remaining (68). [Comoros archaeology](https://www.shh.mpg.de/308075/Boivin-Archaeology-of-the-Comoros) gives settlement and exchange context. Do not extrapolate island-wide government across Madagascar, the Swahili coast or offshore southern Africa. Missing independent polities remain a coverage gap.

926 tests, typecheck, lint, formatting and overlay, event and review checks passed. Data and production build passed with 253 approved rules and no drafts. Retain existing chunk and six evidence warnings.
