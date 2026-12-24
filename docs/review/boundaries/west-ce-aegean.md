# West Asia B08 · Aegean preview

[Before and after](west-ce-aegean.png) · [410 checks](west-ce-aegean.csv) · [Proposed rules](pre-aegean/draft.json) · [Baseline census](pre-aegean/1-west-asia-census.csv)

Run node scripts/boundaries/mediterranean-check.mjs --aegean --preview. Yellow on the left is missing land. Rows 1–5 show the first year of the Roman series, 6–10 the first year of the Eastern Roman series. Colours distinguish periods. Only the target mask is drawn in each comparison.

| Island | Land part | Added km² per state | 1–394 CE         | 395–499 CE          |
| ------ | --------- | ------------------- | ---------------- | ------------------- |
| Lesbos | 43        | 83.532204           | empire-lesbos-ce | byzantine-lesbos-ce |
| Kos    | 884       | 138.681799          | empire-kos-ce    | byzantine-kos-ce    |
| Ikaria | 892       | 33.994548           | empire-ikaria-ce | byzantine-ikaria-ce |
| Rhodes | 3694      | 22.730754           | empire-rhodes-ce | byzantine-rhodes-ce |
| Chios  | 3697      | 10.903341           | empire-chios-ce  | byzantine-chios-ce  |

Each draft has confidence 1. These represent nominal imperial display under the existing [Cliopatria](https://github.com/Seshat-Global-History-Databank/cliopatria/blob/04b4e06bb4cce4f4834a057efbd23d4453619256/cliopatria.geojson.zip) IDs Q2277 and Q12544, including the source transition in 395. The same single source owner intersects each island in every one of 82 states across 64 rows. The proposal fills the missing portion of the modern main island. It does not establish continuous direct administration or abolish civic privileges. See [early island status](https://www.cambridge.org/core/books/cyprus-crete-and-the-aegean-islands-in-antiquity/from-independence-to-dependence-the-administrative-status-of-the-aegean-islands-from-129-bc-to-294-ad/4A254CEB2266C96063586CAAFF55749F), [changes on Rhodes](https://upload.wikimedia.org/wikipedia/commons/4/4c/Rhodes_in_ancient_times_%28IA_cu31924028550980%29.pdf#page=48) and [uncertainties on Chios](https://etheses.durham.ac.uk/id/eprint/1050/1/1050_v1.pdf#page=54). The [late province list](https://classics.nsu.ru/scholeru/13/13-2-avaliani.pdf#page=6) names Kos, Rhodes, Chios and the Lesbos cities of Mytilene and Methymna. [Ikaria](https://www.visitikaria.gr/en/ikaria/history) provides broad Roman context only. The late status there rests primarily on the source polygons.

At both endpoints of each state the fitted output agrees. For each island the output equals the union with the original component, leaves no residual land and has no positive intersection with other components or ring crossings. The old-minus-new diagnostic allows less than 1e-7 km² rounding residue. Parts 5783 and 5900 share source polygons with Kos and Chios respectively. The unions add only the five main masks. No adjacent islet, mainland gap or sea is newly assigned. The development browser showed Lesbos in 394, Kos in 1, Ikaria and Chios in 395 and Rhodes in 499 at maximum zoom. Rotation and selection confirmed both imperial IDs on Kos and Rhodes respectively. Mainland gaps remain visible. The full camera review is pending.
