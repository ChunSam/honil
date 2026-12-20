# Europe B06 · 1000–1499

[West Asia B09](west-1000-views.sha256) · [Roster](3-europe-scope.csv) · [State report](3-europe.json) · [Country observations](3-europe-coast.csv) · [Study index](3-europe-research.csv)

262 IDs, 447 study keys, 371,901 references, 262,180 arcs and 12,231 components over 69 states. 65 distinct observations each check 62,252 edges and 2,046 windows. Zero overlap flags. [Exposed windows](3-europe-windows.csv) contain 48,286 state-window warnings, including 5,610 with multiple IDs. Of the 54,789 owner occurrences, 54,725 are local and [64 adjacent](3-europe-adjacent.csv). Keep all warnings open. A single participant does not establish control of the entire missing area.

## Approved changes

- [Contacts](europe-1000-contacts.md). 23 rules, nine original vertices, 101 duplicate fills removed. Preserve concurrent Tver and Provence cuts. Tver chronology remains open at 1485.
- [Six islands](europe-1000-coasts.md). 11 rules. All 174 applications clear the corresponding island window. Iceland retains only the three transition warnings.
- [Mainland](europe-1000-mainland.md). Four rules, 38 applications. The [94 ring failures](3-europe-ring-holds.csv) are logged per cache miss and excluded. Keep western Languedoc and Ligurian multi-party gaps open. Modern masks do not reconstruct deltas. Revisit 1497–1501 at the era boundary.

## Decision for every remaining study key

Apply these limitations to each matching key in the study index. Retain the input outside reviewed repairs. Grouping follows sample coordinates, so a polity can appear in multiple regions. Review adjacent warnings even when all the source references are dry.

- dry and inland. 88 IDs have no offshore or mixed source reference in this batch. Their proximity to an exposed tile alone does not justify an extension. Route inland precision to B07.
- atlantic. [Welsh marcher lordships](https://medievalswansea.ac.uk/en/context/norman-castle-towns/index.html), [Scottish geography](https://paradox.poms.ac.uk/about/introduction.html) and the [Channel Islands](https://onlinelibrary.wiley.com/doi/10.1111/1468-229X.13269) give different scales of authority. Keep tidal margins and island succession open. Mask 32 extends outside the European box. [Kujataa](https://whc.unesco.org/en/list/1536) settlement evidence does not support filling Greenland.
- baltic. [Visby](https://medeltiden.kalmarlansmuseum.se/en/livet-i-staden/stader-runt-ostersjon/visby/) and [the 1361 conflict](https://historiska.se/en/exhibitions/medieval-massacre/) constrain transitions but leave local control and other Baltic islands uncertain. No extrapolation from port or trade ties to a coastline.
- west. [Valencia chronology](https://descargas.intef.es/recursos_educativos/It_didac/Geo_Hist_ESO/2/05/02_Formacion_corona_Aragon/los_nuevos_reinos_mallorca_y_valncia.html) and the linked Provence and Balearic studies leave taifa succession, ports, river outlets and inland county limits unresolved. Keep African margins for the next batch.
- italy and balkan. The island and mainland studies above, [Dalmatian coast](https://hrcak.srce.hr/file/84052#page=10) and [Trogir](https://hrcak.srce.hr/file/313013#page=30) do not delimit continuous control between city jurisdictions, lagoons and mountain passes. Preserve conflicting island and cross-strait claims.
- aegean, black, azov and crimea. Carry the [West Asian evidence](west-1000-coast.md), [island review](west-1000-islands.md) and [steppe review](central-1000-coast.md). [Caffa](https://citeseerx.ist.psu.edu/document?doi=d3416901b25adece6f329c2df94b23305c5d38e3&repid=rep1&type=pdf#page=158) commercial connections cannot define adjoining shoreline limits. Retain the Thrace and Argos transition flags.

Run coast-batch.ts --batch=3,5 on a fresh audit, europe-1000-windows.mjs and europe-1000-disposition.mjs. The latter uses the archived pre-repair scan in coverage. Full single-worker tests passed (1,014). Type, lint, formatting, review, overlay and event checks passed with six pre-existing overlay warnings. Data build hashes match. Production bundle checks found 478 approved and zero draft rules. Large chunk warning remains. Rotations and the complete visual comparison belong to B09.
