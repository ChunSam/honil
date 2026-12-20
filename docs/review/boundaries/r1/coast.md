# R1 · 1800–1913 · shared coast fit

Status: implementer checks passed. The independent R1 review has not run. Islands and remaining strips are open.

## Change

`fitsWholeCoast` enables the B05 coast fit for 1800–1913. It moves an open shore up to 0.25° toward nearby water and leaves junctions and foreign borders alone. It does not assign untouched islands. Pieces of one country no longer move into each other (found at the Mississippi delta, 6.44 km² in 36 states). `point-in-polygon.ts` replaces a library scan with an indexed one that returns the same answers.

## Checks

- `node scripts/boundaries/period-fit.ts 1800 1913` compares all 50 states with the previous display. No new overlap above 1e-6 km², crossing, inverted ring or coordinate out of range.
- `node scripts/boundaries/period-gaps.ts 1818 1818 [--before]` lists blank land of at least 3 km² and 0.9 km mean width. Narrow strips touching one country fell from 252,074 to 75,796 km² (2,734 to 1,707 strips). Strips touching several countries fell from 83,071 to 22,690 km² (599 to 403).
- The same scan over 1800–1913 ran before the last sibling fix. It lists 3,296 islands that are blank in at least one state, 2,482 of them throughout. These are unresolved, not errors with a known owner.
- 1,043 tests, types, lint and format pass.
- Year switches in headless Chrome without a GPU: long tasks total 715–1,074 ms before and 500–740 ms after. Both exceed the 200 ms target. Measure on real hardware in B11.

Views before (left) and after (right): [France](france.jpg), [Italy](italy.jpg), [Seto](seto.jpg), [Mississippi delta](delta.jpg). Brazil, Korea, Southeast Asia, Canada, the Bering Strait, China, southern South America and a world view were also inspected. Country-by-country captures and the 200-point sample are still to do.

## Open

- Seto islands, Ulleungdo, part of Tsushima and islands off southwest Korea are blank.
- Allowing pieces of one country to ignore each other, or widening the search to 0.4°, did not reduce the remaining strips. Neither was kept.
