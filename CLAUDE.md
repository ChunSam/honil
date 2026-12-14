# CLAUDE.md

## Project
Honil (혼일) — a 3D history globe with a year slider, Korean-first, with a Korean-scholarship
override layer for East Asia. The plan and task list live in `docs/PLAN.md`.

## Non-negotiables
- Work one Task from `docs/PLAN.md` at a time. One Task = one PR. (advisory)
- Overlay polygons in `data-src/overlay/` are built by Claude from evidence only, never by
  guessing or tracing a map image. Pipeline: documentary description → anchors → polygon.
  - Anchors are (a) named places (fortresses, capitals) with public coordinates, e.g. Wikidata,
    and (b) natural features (rivers, ridges, coastlines) taken from Natural Earth geometry.
  - Every polygon lists its anchors in `anchors`; segments joining anchors with no evidence are
    marked `"unsupported": true`.
  - Never set `reviewed: true`; only a human does that after checking. Unreviewed polygons are
    excluded from production builds, and their `confidence` is at most 2.
  (enforced by `scripts/validate-overlay.ts` once Task 3-3 lands; advisory until then)
- Any new historical fact (year, territory, event) must carry a source URL in the same change.
  No source, no addition. (advisory; enforced for overlays by `validate-overlay.ts` after 3-3)
- Source priority: public/academic Korean sources first (우리역사넷 contents.history.go.kr,
  한국민족문화대백과사전 encykorea.aks.ac.kr, Britannica, etc.). Wikipedia is allowed only as a
  secondary source for world (non-Korean) history events. (advisory)
- Baseline is Korean public education. Precedence: Ministry of Education curriculum documents
  and writing guidelines (집필 기준) → content common to the authorized high school 『한국사』
  textbooks (2022 revised curriculum). Where textbooks disagree, do not pick one: make it a
  theory toggle candidate or set `confidence: 1`. Use textbook text as evidence, never copy
  textbook maps (copyright). (advisory)
- Never edit `data-raw/` or `public/data/` by hand. Regenerate them with `scripts/`. (advisory)
- Write the test before the code for any data transform or lookup logic
  (epoch lookup, merge, validation). (advisory)

## Style
- Language split:
  - Talking to the user (chat replies, progress reports, questions): Korean.
  - Agent-facing working docs (`CLAUDE.md`, `docs/PLAN.md`, `docs/*.md` audits/notes),
    code, comments, commit messages, PR descriptions: English.
  - User-facing UI text and data fields meant for display (`name_ko`, `title_ko`,
    `summary_ko`, `note_ko`): Korean.
- In any user-facing text, label the sea east of the Korean peninsula "동해", and show
  Dokdo (독도) as Korean territory.
- Years: negative integers = BCE, both ends inclusive (Cliopatria convention). Display as
  "기원전 108년" / "476년".

## Operational Notes
- When a Task is done, tick its checkbox in `docs/PLAN.md` in the same PR.
- Audience: middle/high school students and teachers. Event and description copy: 2–3 Korean
  sentences, prioritizing events in middle school 『역사』 and high school 『한국사』/『세계사』.
- Events (`data-src/events/`) and manual name translations: Claude drafts with sources, a human
  reviews in the PR before merge.
- The repo is public (required for GitHub Pages on the free plan): never commit secrets.
  Code is MIT; our own data (`data-src/`) is CC BY 4.0 (see `docs/licenses.md`).
- `historical-basemaps` is GPL-3.0: reference only, never bundle it into the app.
- Cliopatria is CC BY 4.0: any use incl. commercial is fine, but every derived output must keep
  its attribution, license link, and change notice (exact text in `docs/licenses.md`).

## Principles
- Contested areas are never settled by us: show each theory as a toggle with its sources.
  The default is the mainstream (textbook) view.
- Do not trace textbook or published maps; build from cited text and reusable data
  (e.g. KOGL Type 1 / 공공누리 1유형, Natural Earth, Wikidata).
