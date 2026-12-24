# South Asia 500–999 · B08 overlap proposals

[Earlier approval](south-500-frontiers.sha256) · [Input](pre-south-500/2-south-asia-islands.json) · [Original checks](south-500-raw.json) · [Display checks](south-500-cuts.json) · [Preview](south-500-parts.png)

Reproduce with south-500-parts.mjs, south-500-cut-check.mjs and regional-islands.ts --batch=2,2 --south-500-preview. Original comparisons use [Cliopatria](https://github.com/Seshat-Global-History-Databank/cliopatria/blob/04b4e06bb4cce4f4834a057efbd23d4453619256/cliopatria.geojson.zip) at full precision. Of 216 state and component conflicts, 188 have original intersection under 1e-8 km². Restore 426 point and row combinations only where the original segment is present and the point internal with line distance below 1e-14 degrees. This includes remote components. Recheck the whole region.

28 cases still need presentation precedence. Use the smaller source feature's existing outline to preserve its detail. These are confidence 1 drafts. The [frontier evidence](south-500-frontiers.md) covers both participants and the [Sind and coastal record](south-500-coast.md) covers the earlier corrections. None of these sources establishes an exact political division. Do not infer jurisdiction from the display precedence. Each pair reports the uncertainty, including both notes on 3817 and 3836. In image order, left red marks duplication, right orange is retained. Scale varies by row. Thin intersections can be subpixel even at this scale.

| Draft                         | Interval | Trim           | Keep      | Approximate display km² |
| ----------------------------- | -------- | -------------- | --------- | ----------------------- |
| vakataka-pallava-546          | 546–554  | 1949           | 1686      | 61.885                  |
| chalukya-pallava-602          | 602–625  | 2095,2164      | 2104      | 63.199                  |
| tibet-kamarupa-623            | 623–626  | 2162           | 1978      | 85.748                  |
| kannauj-karkota-732           | 732–750  | 2583,2606,2633 | 2589,2653 | 1.321                   |
| paramara-chandela-980         | 980–999  | 3836           | 3725      | 28.937                  |
| chauhan-chaulukya-980         | 980–999  | 3844           | 3817      | 0.000045                |
| western-chalukya-paramara-980 | 980–999  | 3824,3910      | 3836      | 119.524                 |

The 732 union comparison gave a spherical area estimate of 0.000660 km² for a collinear triangle. Check both direct differences below 0.00001 km² and require each triangle of the planar symmetric difference to have absolute determinant below 1e-12 degrees squared. Removed vertices must belong to the intersection. Check untouched features against the same restored nodes, no ring crossing in clipped features and disjoint fills. The preview is geometric and does not change the source. Revisit the 1000 transitions.
