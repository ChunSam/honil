# R3 · 1914–1945 · stray German pieces

Status: draft again. The user approved the first version on 2026-12-22 after seeing the preview. The first review then found that it blanked Naxos in 1944, so the recipe gained one exception and is back to `reviewed: false` until the user approves the changed recipe. The generated coasts already include the draft, so approval changes only the flag. **Do not merge while it is a draft:** a production build would show the stray pieces beside coasts built without them.

## Finding

The pinned source file gives Nazi Germany 172–191 pieces in every row from 1936 to 1944. Most are raster cells of about 40 km² that rim Ladoga, Onega, Peipus and the IJsselmeer, or sit on coasts and borders from Spain to Iran. Germany held none of this land before the war ([USHMM](https://encyclopedia.ushmm.org/content/en/article/german-prewar-expansion), [GHDI](https://germanhistorydocs.org/en/nazi-germany-1933-1945/germany-territorial-expansion-1935-1939)). The sources describe where Germany expanded; they do not discuss these places one by one.

## Rule (`data-src/source-fragments.json`, `scripts/build-source-fragments.ts`)

1. 1936–1939: every piece under 400 km² is stray, except one that lies over a tenth on German land of the 1932 row, and Sylt, which is kept by name. Only Sylt is kept in practice.
2. 1940–1944: a piece is stray only if at least half of it was stray before the war and it does not adjoin German-held territory over 400 km². Naxos is kept by name in 1944: the source piece grows from 347 to 396 km² there and takes in the part that was Italian in 1941–1943, and it paints the islands around it German too. It is the only stray that grew in 1940–1944.
3. A stray piece with exactly one country around it (at least a tenth of its outline, 1.5 km out) joins that country. Any other becomes blank.

| Years     | Stray | Joined km² |
| --------- | ----- | ---------- |
| 1936–1937 | 188   | 10,978     |
| 1938      | 185   | 10,978     |
| 1939      | 184   | 10,978     |
| 1940      | 163   | 9,346      |
| 1941      | 154   | 9,341      |
| 1942      | 145   | 7,920      |
| 1943      | 142   | 8,483      |
| 1944      | 127   | 7,166      |

In 1936, 116 pieces join a country and 72 become blank.

## Checks

- Wherever the 1932 row paints the place of a joined piece, the owner given in 1936 and 1939 is the 1932 owner or the regime that followed it (Greece, Spain).
- The area gained equals the area given in every row; no crossing or inverted ring; 7–23 ms per year change, once per row. 1932 and 1945 are untouched.
- Preview (`VITE_FRAGMENT_PREVIEW=1 npx vite build`), before left and after right: [lakes, Greece, IJsselmeer](fragments-lakes.jpg), [Sylt, Onega 1942, Middle East, Europe](fragments-wide.jpg).

## Known limits

- The rims and beds of Ladoga and Onega stay partly blank, with a stepped outline from the source.
