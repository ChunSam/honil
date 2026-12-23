# R3 · 1914–1945 · report for review

Status: technically approved by the independent re-review (2026-12-22, commit 64992ba). The first review (commit 2097739) had found that Naxos was blanked in 1944. The user's approval of the changed recipe is still open, and `npm run validate:reviews` fails until then.

Update, 2026-12-23: R4 changed the output of this period after approval (held islands, coasts whose fit had been rejected, joined pieces, rebuilt paths and patches). The numbers below are those at approval. See [held-islands.md](../held-islands.md).

R3 reuses the R1 tools, and adds one source correction (a draft) for 1936–1944. Nothing in the output of R1 and R2 changed: their states and the paths and patches they use are byte-identical to commit 4039801.

## Change

1. `src/data/fit-periods.ts` adds 1914–1945. `src/data/coast-detours.json` holds 6,731 paths (433 new), 552 patches (52 new) and 102 states (24 new).
2. Stray Nazi German pieces of 1936–1944 return to their neighbours or become blank: [fragments.md](fragments.md). The user approved the first version on 2026-12-22. After the review it keeps Naxos German in 1944, so it is a draft again and needs the user's approval before a merge. Coasts are built with it, so approval changes only the flag. Until then, look at it with `VITE_FRAGMENT_PREVIEW=1`.
3. `--from YEAR` (`scripts/boundaries/resume.ts`, `tests/coast-resume.test.ts`) lets both coast builders keep earlier generated states. The 1936–1945 rebuild used it, and after the review the 1944–1945 rebuild, which changed only the 1944 state. The builders join two equal states only when their years follow each other. A full rebuild from nothing is due before the final review, to confirm the same bytes.
4. No island groups were added. Islands without a checked source stay as the source draws them. (Corrected in R4: the coast fit does paint many such islands. See [held-islands.md](../held-islands.md).)

## Checks

Blank land at least 1.8 km wide, not a wholly blank island (`period-gaps.ts 1914 1945`):

| State | One country, under 12 km | One country 12–40 km | Several countries, under 12 km | Lost |
| ----- | ------------------------ | -------------------- | ------------------------------ | ---- |
| 1914  | 3                        | 27                   | 80                             | 0    |
| 1920  | 5                        | 38                   | 86                             | 0    |
| 1932  | 6                        | 59                   | 102                            | 0    |
| 1936  | 6                        | 53                   | 152                            | 0    |
| 1940  | 8                        | 55                   | 118                            | 0    |
| 1944  | 9                        | 59                   | 90                             | 0    |
| 1945  | 11                       | 55                   | 81                             | 0    |

Before the detours and patches, five checked years had 2,843–3,341 one-country strips under 12 km. "Lost" is 0 in all 24 states. The 22 strips left all have an edge on a 4° tile line; across it each meets blank land that is 12 km or wider or touches a second country. About 290 more blank places per state touch no country (parts of unpainted islands and lake beds).

`period-fit.ts 1914 1945`: 30 entries, no crossing or inverted ring.

- New overlap between countries: 5.03 km², 0.99 km wide, near Nan'ao on the Guangdong coast between the Kuomintang or Republic of China and the Empire of Japan, 1920–1944. Under the 1.8 km rule, so recorded only.
- Same country: Norway, the same 1.28 km² seam as in R2.
- The rest are under 0.01 km².

The 4.42 km² overlap at Lefkada came from a stray German piece and is gone.

Overlaps between countries in all states ([list](overlaps.json)): 95, 19 at least 1.8 km wide, all in the source (the Chinese opposition of 1930, the Tianjin concessions, the Kuwait neutral zone, the Suez Canal zone).

Captures (taken before the Naxos fix, which changes only 1944; Naxos 1943 and 1944 were opened again after it): 109 of 141 countries change outline ([list](countries.json)). 218 views before and after at 1366×800 (production builds of R2 and this change): no land became sea. Six views lost colour, all of it stray German pieces that the recipe blanks (Golan, Andorra, Lefkada, Apennines). Colour changes in 14 views are the same recipe or the hover tint. I opened 11 of these 16 views by eye and did not open 099w, 106w, 092p, 102w and 103p at full size; the pixel comparison covered them. Before left, after right: [Lebanon, Provence, Greece 1936 and 1932, Italy](coasts.jpg).

The country panel for Nazi Germany 1936 shows the note and both source links.

1,075 tests, types, lint and format pass.

## Known limits

- Rule 3 as amended: strips touching several countries and one-country ground 12–40 km thick stay blank without ownership evidence. 1936–1939 has more of them than other years, because stray pieces between several countries became blank.
- Ladoga and Onega keep a stepped blank outline.
- Overlaps from the source, inland borders and attributions follow the source.

## Reproduce

```
node scripts/build-source-fragments.ts
node scripts/build-coast-detours.ts --from 1914    # or without --from, about 90 min
node scripts/build-coast-patches.ts --from 1914    # or without --from, about 70 min
node scripts/boundaries/period-gaps.ts 1914 1945
node scripts/boundaries/period-fit.ts 1914 1945
node scripts/boundaries/period-samples.ts 1914 1945
node scripts/boundaries/period-countries.ts 1914 1945
VITE_FRAGMENT_PREVIEW=1 npx vite build
```
