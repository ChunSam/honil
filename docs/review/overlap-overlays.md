**Approved by the human reviewer on 2026-12-15 (display clipping and the three note_ko edits).**

## Overlay priority on the globe

Please compare the two panels in each SVG. Purple is the retained Cliopatria row, teal is the active Honil fill, and dark shading on the left shows the former overlap. On the right, only the base fill recedes. The overlay owns the shared stroke, including the dashed frontier. The diagrams show vector footprints before land masking. See the [Silla](overlay-silla-north.md) and [Goryeo](overlay-goryeo.md) reviews for the evidence and uncertainties.

| Years    | Active fill              | Clipped base row (zero-based)                  |   Cut km² | Before and after                                          |
| -------- | ------------------------ | ---------------------------------------------- | --------: | --------------------------------------------------------- |
| 676–681  | 신라 · Daedong (default) | 당나라 Q9683 #2431                             | 48,329.17 | [676](overlay/overlap-unified-silla-676-2431.svg)         |
| 676–681  | 신라 · Yeseong           | 당나라 Q9683 #2431                             | 33,135.68 | [676](overlay/overlap-unified-silla-676-yeseong-2431.svg) |
| 983–993  | 고려                     | 요나라 Q4958 #3834 through 989, #3869 from 990 | 10,097.27 | [983](overlay/overlap-goryeo-983-3834.svg)                |
| 996–1009 | 고려                     | 요나라 Q4958 #3869                             | 14,230.68 | [996](overlay/overlap-goryeo-996-3869.svg)                |

The two Liao rows have the same local intersection in the first period. Tang remains unchanged in 675 and 682. The 994–995 gap between the Goryeo recipes remains on the base. Switching theories restores the portion of Tang outside the selected Silla outline. Source dates, citations and reviewed outlines are unchanged. Each panel names the other polity for each overlap above 1,000 km² (spherical area, radius 6,371 km).

## Smaller cuts without panel notes

| Years     | Active fill              | Clipped base row                    | Cut km² |
| --------- | ------------------------ | ----------------------------------- | ------: |
| 400–449   | 가야                     | 신라 #1457                          |   11.71 |
| 450–512   | 가야                     | 신라 #1457                          |   15.81 |
| 479–500   | 백제 · Han buffer only   | 신라 #1457                          |  128.83 |
| 479–500   | 고구려 · Han buffer only | 북위 #1781 in 479, #1790 thereafter |   19.87 |
| 1392–1408 | 조선                     | 명나라 #6401, #6580, #6588          |   77.80 |
| 1449–1454 | 조선                     | 명나라 #6886, #6911                 |  421.28 |
| 1636–1639 | 조선 · relabel           | 조선 #8469                          |   28.15 |

The Han buffer uses the fills remaining after exclusion. The mask itself never claims the buffer. In 1636 two fragments of the same polity overlapped. Splitting shared edges at relabel vertices before clipping keeps the combined exterior continuous.

## Verification

- Repeated the [survey](overlap-survey.md) class d comparison on the decoded production map before and after the change. All 506 epochs split into 522 default and 13 alternative intervals, including Nangnang, Goguryeo and Silla. Areas above use the survey's EPSG:6933 method with edges densified to 0.05°. Values are per footprint, never summed across years.
- No class d pair remains, even with a 1 m² tolerance. The overlay geometries matched exactly. For each changed base row, comparing its union with all active overlays before and after showed only floating-point differences. This preserves total coverage, including existing gaps.
- After `npm run build:data`, run `node scripts/audit-groups.ts` for the full slider check and `npm test` for coverage, cap raycasts and theory switching. Run `npm run review:overlay` to regenerate the comparisons. The [attribution and change notice](../licenses.md) apply.
