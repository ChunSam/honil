# 1.0 pre-release review, Phases 0–16

2026-12-16, local production preview under /honil/. This supplements the [candidate assessment](readiness.md). The walkthrough uses the in-app browser with viewport overrides. It does not represent physical phones or participant research.

## Walkthrough

1. **Open the [1815 Mediterranean view](release-ui/01-desktop.jpg).** The year, search, event window and map tools are visible. Ordinary year comparison kept the Mediterranean camera. Invalid year zero preserved the selected year and explained the allowed range.
2. **Search for Joseon.** The geography filter broke across three lines at 360 px. Wider space for the long label kept all four controls on one row, including at 320 px. The search input retains its accessible name and focus outline. [Before](release-ui/02-search.jpg) · [After](release-ui/19-search.jpg)
3. **Open [the country history](release-ui/03-history.jpg) and compare 1391 with 1392.** The shortcut previously showed the Mediterranean on [portrait](release-ui/04-compare-before.jpg) and [landscape](release-ui/05-compact-before.jpg) screens. It now frames the documented event, collapses the phone sheet and focuses side A. The controls remain available. [After](release-ui/20-mobile.jpg) · [475/476 on a short screen](release-ui/15-baekje.jpg)
4. **Switch sides and return.** A country absent from the active map retained the last boundary and its sources. Clear both while preserving the profile and the warning. The boundary reappears when available. Restore the 1815 camera and the initiating button on return. [Stale border](release-ui/13-split.jpg) · [Cleared](release-ui/14-split-after.jpg) · [Return](release-ui/08-return.jpg)
5. **Prepare 1392–1394.** Show the first year and the linked event location before starting. Time advances only on explicit play. Stop at the founding event, open the pin and inspect its sources. [Before](release-ui/09-play-before.jpg) · [Prepared](release-ui/11-play-after.jpg) · [Detail](release-ui/12-source.jpg)
6. **Open map settings.** The footer was partially clipped at 1024 × 768. The settings list now scrolls between the heading and footer. Checked 360 × 740, 390 × 844, 844 × 390, 1024 × 768 and 1366 × 800. The completion button returned focus to the trigger. [Before](release-ui/16-layers.jpg) · [After](release-ui/17-layers-after.jpg) · [Landscape](release-ui/18-landscape.jpg)
7. **Read the 1392 evidence.** Distinguish the base series starting in 1395 from the supplement starting in 1392. The [previous selection](release-ui/22-joseon-before.jpg) showed only the Jeju account on country-level entry. The general account takes priority on entry, while a direct island selection retains its own sources. The comparison includes all matching fragments and requires each specified polity. [Final comparison](release-ui/23-joseon-after.jpg). Confirmed the separate Jeju account via the first regional search result.

## Coverage by phase

| Phases | Verification                                                                                                                                                                        |
| ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0–2    | Reviewed setup, licence attribution and CI configuration. Rebuilt data from the local cache. Epoch, timeline, zoom, camera, label and manual-name suites passed.                    |
| 3–5    | Checked overlay and event validation, theory choices, selection and nearby-event tests. Verified the linked event detail.                                                           |
| 6–8    | Checked the subpath production build, loading, About, modern-era labels, overlaps, slivers and shared borders. No remote deployment.                                                |
| 9–10   | Walked through search, invalid year entry, keyboard focus return, sidebar and portrait sheet. Phase 9-4 remains open.                                                               |
| 11–12  | Checked geography and trade validation, world coasts, outlets, river, relief, route and layer suites. Rechecked the settings dialog.                                                |
| 13–16  | Checked [event approval](phase13-events.md), profiles, [chronology](chronology.md), comparison, playback and history tests. Reproduced the cross-region journey in the walkthrough. |

## Release limits

- Phase 9-4 still needs iOS Safari, Android Chrome and the [five-participant exercise](../ux/README.md). Screen-reader speech, real touch ergonomics and hardware rendering were not tested. The previous 217 ms dual-view software frame remains a risk, not a fresh measurement.
- [Manual labels](names-ko-manual.md) and [geography](geography.md) still contain review requests. No formal review submissions were returned for [PR 12](https://github.com/ChunSam/honil/pull/12) or [PR 54](https://github.com/ChunSam/honil/pull/54). That does not rule out approval elsewhere. Confirm editorial sign-off before release. The review validator only detects explicit pending headings.
- No historical recipes, event facts or translations changed. The six existing unsupported boundary warnings remain. This review sampled live views and ran the full suite. It did not manually re-audit every historical source, year or geographic outline.

## Final checks

Revision ff4ef0f0b1 using the same digest as the phase logs. Node 26.12.1. Completed npm run build:data, typecheck, lint, format:check, npm test (555 passing tests, 61 files), validate:overlay, validate:events, validate:geography, validate:trade, validate:histories and validate:reviews, BASE_PATH=/honil/ npm run build and git diff --check. Production validation covered 21 overlays, 124 events, 10 rivers, 2 routes and 27 milestones. Independent session phase16_review approved the changes after reviewing code, tests and available captures. The implementing session verified the final general and regional accounts in the browser.

Recommendation. Proceed to device and participant testing. Keep public release separate from this technical review.
