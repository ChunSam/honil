# South Asia 1000–1499 · B08 overlap review

[Original report](pre-south-1000/3-south-asia-islands.json) · [Raw comparison](south-1000-raw.json) · [After restoring points](pre-south-1000/post-nodes.json) · [Proposals](south-1000-draft.json) · [Measures](south-1000-measures.json)

Run south-1000-parts.mjs against the initial 408 contacts. For each candidate require an original point strictly inside the original unbroken edge with perpendicular error under 1e-14 degrees. Of 366 matching tuples one already exists in the previous period. Restore the other 365 when both source rows are present. Check the same two Sri Lankan points on rows 6644 and 6173 again in the 1502 state. The raw comparison measures entire source feature pairs even when the detected intersection is only one component. Do not sum repeated areas.

Three point regressions failed before the change and passed after. This leaves 84 positive contacts in eight pairs. Run south-1000-cuts.mjs and south-1000-check.mjs. Nine first-state overlap regressions failed before the drafts. Check all 84 state applications for combined footprint, vertices, ring simplicity and unaffected participants. Endpoints appear in coverage/boundaries/south-1000-preview from south-1000-preview.ts. Run regional-islands.ts --batch=3,2 --south-1000-preview to check simultaneous cuts.

[Frontier research](south-1000-frontiers.md) covers both sides. Retain the [previous period](south-500-parts.md) precedence for Paramara, Chauhan and Western Chalukya. Preserve Chandela consistently on both contacts. Where an eastern or northern participant changes, keep a consistent outline on the shared sector across the succession. Keep Lohara at the two highland contacts. The 37.38 N contact is remote from the Kashmir core. Treat the label and authority there as uncertain. These are confidence 1 display choices only. No proximity inference or historical ownership claim. Preserve both uncertainty notices where a participant occurs twice.

| Trim             | Retain        | Dates     | States | Display km² per state |
| ---------------- | ------------- | --------- | ------ | --------------------- |
| Paramara         | Chandela      | 1000–1201 | 24     | 12.888–28.937         |
| Paramara         | Chandela      | 1210–1226 | 3      | 28.937                |
| Pala             | Chandela      | 1000–1084 | 12     | 2.020                 |
| Chauhan          | Chaulukya     | 1000–1055 | 9      | 0.000045              |
| Western Chalukya | Paramara      | 1000–1187 | 22     | 119.523–119.893       |
| Sena             | Eastern Ganga | 1072–1151 | 8      | 12.510–92.363         |
| Eastern Ganga    | Pala          | 1111–1146 | 3      | 148.923               |
| Ghurid           | Lohara        | 1202–1205 | 1      | 0.150                 |
| Khwarazm         | Lohara        | 1206–1215 | 2      | 0.150                 |

![First-state diagrams](south-1000-preview.png)

In state order and then proposal order within each state. Left red marks duplicate paint and right orange retains precedence. The scale varies. Some narrow contacts remain below screen resolution.
