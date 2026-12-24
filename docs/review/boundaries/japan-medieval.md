# B06 East Asia 500–999 · Japan · three partial islands

[Evidence and exclusions](east-500-japan-research.md) · [Exact drafts](japan-medieval-draft.json) · [Preview](japan-medieval.png). Left gold indicates missing land. Right green indicates proposed coverage. Each row uses its own scale. Modern main island masks extend original partial colours at confidence 1. No claim of exact historical shoreline or continuous direct control. Years and period labels are inherited display bounds. In particular 793 is a data split.

- Awaji 1062 · nara-710-awaji (710–792) and heian-793-awaji (793–999), +579.70 km².
- Yashiro 1059 · nara-710-yashiro (710–792) and heian-793-yashiro (793–999), +138.22 km².
- Kyushu 15 · nara-724-kyushu (724–792) and heian-793-kyushu (793–999), +1,189.03 km². Hold through 723 because the fit also reaches southern Kyushu and the earlier source intervals include conflict.

Hold earlier coverage until better dated evidence. Honshu frontier and wholly absent islands such as Shikoku 6732 are separate outstanding items. No extension to those masks.

Run japan-scan.mjs and format draft. Run east-ce-check.ts --preview separately with --awaji, --yashiro and --kyushu. All 61, 61 and 57 applications passed on the combined preview, with each target removed individually and baseline intersections checked without all three. No additional overlaps or self-crossings, residual under 0.001 m². japan-medieval-preview.mjs compares all intersections rounded to nine decimals for illustration. 827 tests, typecheck, lint, formatting and validation passed with six prior warnings. Build excludes all six drafts.

Dev browser zoom 0.08 compared 710 Awaji and Yashiro and 724 Shimabara before and after. Checked 709 Awaji and 723 Kyushu exclusions, 793 Kyushu and rotated Awaji, 999 rotated Yashiro. Verified selection names and links for 710 Awaji, 724 Shimabara and 793 Yashiro. Remaining direct views pending.
