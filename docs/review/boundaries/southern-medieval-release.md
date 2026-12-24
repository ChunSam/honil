# B06 East Asia 500–999 · southern island promotion

The user approved all [16 exact rules](southern-medieval.md) after preview. Only the reviewed flags changed. Regenerated the data and production bundle. Release check counted 130 approved and zero drafts. Tests 826, typecheck, lint, formatting and validation passed with six prior warnings. Both previous regional deltas were replayed.

Run east-ce-check.ts with --lantau and --medieval-dongshan separately on the approved build. All 96 and 92 applications passed. The tiny Q9683 and Q466433 remote intersections remain unchanged in v221 and v222. B07 review pending.

Production at zoom 0.08 checked both islands at all eight start years each, plus 501 and 900 for both, Lantau at 675, 880 and 911, Dongshan at 936 and 999. Rotated east and west in both 676 theories. Verified links by selecting Southern Han in 922 and Min in 911. Other direct views await B09.

Run east-500.ts, regional-ledger.ts --batch=2,0, east-500-contacts.mjs, east-500-windows.mjs and east-500-diff.ts --southern against [the baseline](pre-southern/2-east-asia.json) and coverage/boundaries/pre-southern.

Of 101,220 observations, 188 island fills changed and exposures fell from 20,705 to 20,517. A further 92 Dongshan and 9 Lantau adjacent mainland measurements differ by less than 2e-12 km or km² after clipping, including a decrease in the Lantau water residual already below 1e-12 km. IDs, open flags and duplicates exact. The other 100,931 records match exactly. Unaffected edge comparison drift below 1e-12. Only the adjacent windows 4,234,47 and 4,227,44 with an active target are eligible for the bounded comparison.
