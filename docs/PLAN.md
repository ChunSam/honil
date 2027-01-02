# Honil (혼일) — Work Plan

> Working title: **혼일 — 한눈에 보는 세계사 지구본** ("Honil — world history on a globe, at a glance")
>
> Start with Phase 0 and go in order. Each Task is sized for one PR. A Phase is done only when
> its ✅ exit criteria are met. Rules for working in this repo are in `/CLAUDE.md`.

---

## 1. Goal

A website where moving a year slider over a globe shows which states and powers existed where in
that year, at a glance.

- **Audience:** middle/high school students and teachers in Korea. Baseline is the Korean public
  education curriculum (see CLAUDE.md for the source precedence).
- **Model:** the MVP is free and non-commercial. A revenue model is decided only after there are
  users.
- **Problem:** Korean schools teach East Asian and Western history separately, so students never
  get a sense of what the whole world looked like at the same moment.
- **Differentiators** (vs. A History of Nations and similar services):
  1. **Korean-first:** state names, place names, and descriptions are all in Korean. "동해" and
     Dokdo labeling.
  2. **East Asia layer based on Korean scholarship (textbooks):** we draw Korean peninsula /
     Manchuria / East Asia borders ourselves and override the public data.
  3. **Theory comparison toggle:** contested areas (e.g. the location of the Lelang commandery,
     낙랑군) are not reduced to one answer; users switch between scholarly theories. Every
     territory shows its sources.
  4. **East–West side by side:** an event panel showing what happened in the East and in the West
     in the same years.

## 1-1. Project name

**Name: 혼일 (Honil)** — subtitle "한눈에 보는 세계사 지구본"

- Origin: the 1402 Joseon world map *Honil Gangni Yeokdae Gukdo Jido* (혼일강리역대국도지도), an
  early East Asian world map covering everything from Korea to Europe and Africa on one sheet.
- Meaning: "unifying into one (혼일) the lands (강리) and historical capitals (역대국도) of many
  states" — matches the intent of seeing Eastern and Western history as one, from a Korean
  viewpoint.
- The About page explains the name and introduces the original map.

Alternatives considered: 천하도 (generic term, buried in search), 동시대 (common word), 그해 세계
(weak as a brand), 누리연표 (no globe feel), Chronoglobe (English, loses the Korean identity).

Before finalizing (tracked in §9):
- [x] Check domains (e.g. honil.kr, honil.app) (checked 2026-12-15 by whois: honil.kr, 혼일.kr,
  honil.net, honil.io unregistered; honil.app likely free (no NS records); honil.com and honil.org
  taken. Not purchased; the site stays at chunsam.github.io/honil)
- [x] Search for existing services / trademarks with the same name (KIPRIS) (2026-12-15: no
  trademark found on KIPRIS, checked by the user; web search found no same-name history map service
  or app)
- [x] Repo name: `honil` (use the same for package and folder names)

## 2. MVP scope

| In | Out (post-MVP) |
| --- | --- |
| 3D globe + year slider (3000 BCE – 2024) | Battle / migration path animation |
| Whole world: public data (Cliopatria) as-is | Reviewing borders worldwide |
| East Asia override: **Three Kingdoms – early Joseon (1st c. BCE – 1450)** | Late Joseon – modern overrides |
| Click a polity → Korean name, span, short description, sources | Accounts, favorites |
| One theory toggle (Lelang location) | Multiple theory toggles |
| East/West key events panel (~100 events) | Curriculum links, quizzes |
| Static site deploy (no server) | Ads, payments |

## 3. Tech stack

| Area | Choice | Why |
| --- | --- | --- |
| Build | Vite + TypeScript | Light and fast, easy for Claude Code to work with |
| Globe | **globe.gl** (three.js) | Polygon layers, labels, rotation built in. If blocked, consider MapLibre GL's globe projection |
| UI | Plain TS + minimal CSS (no framework at first) | Simple screen. Consider Svelte if it grows |
| Preprocessing | Node scripts + mapshaper (simplification) | Source data is large; shrink it to static files before build |
| Deploy | **GitHub Pages** (decided 2026-12-14) | GitHub Actions deploys to https://chunsam.github.io/honil/ on pushes to `main` or manual dispatch after checks pass. Revisit Cloudflare Pages only if traffic grows or a need appears (custom domain on Cloudflare, Korea latency, per-PR previews) |
| Tests | Vitest (data transform and year lookup logic) | Bugs cluster in data logic more than in rendering |

## 4. Data design

### 4.1 Sources

| Data | Use | License | Status |
| --- | --- | --- | --- |
| [Cliopatria](https://github.com/Seshat-Global-History-Databank/cliopatria) `cliopatria.geojson` (~14k rows) | World base layer | **Must read LICENSE.md directly** (A History of Nations cites it as CC BY 4.0) | Verify in Phase 0 |
| [historical-basemaps](https://github.com/aourednik/historical-basemaps) | Comparison / reference | GPL-3.0 (copyleft risk if shipped with our code → never the base layer) | Reference only |
| Wikidata Korean labels | Korean state names | CC0 | Look up via Cliopatria's `Wikidata` IDs |
| [Natural Earth](https://www.naturalearthdata.com/) rivers, coastlines, physical features | Natural-feature anchors for overlay borders | Public domain | Phase 3 |
| Wikidata place coordinates | Place anchors (fortresses, capitals) for overlay borders | CC0 | Phase 3 |
| East Asia override layer (built by Claude from evidence, human-reviewed) | Korean-scholarship override | Our own, CC BY 4.0 | Phase 3 |

Cliopatria fields: `Name`, `geometry` (EPSG:4326 polygons), `Area`, `Type` (POLITY/RELATION),
`FromYear`, `ToYear` (negative = BCE, both ends inclusive), `Wikipedia`, `Wikidata`, `SeshatID`.

### 4.2 Build output (`public/data/`)

```
public/data/
  base/epochs.json            # years where any border changes (slider snapping)
  base/{epochStart}.topojson  # simplified world polygons per epoch
  fitted/{epochStart}.json    # outlines fitted to the coast (year-change-speed.md)
  overlay/east-asia.geojson   # Korean-scholarship East Asia layer
  names/ko.json               # Wikidata ID → Korean name
  events/events.json          # East/West events
```

- Don't emit one file per year. Group by **epoch** (a span with no border change).
  Slider value → find the epoch → load that file.
- There is only one zoom level, so tune simplification for the whole-globe view
  (target: ≤ 300 KB per epoch file).

### 4.3 East Asia override schema

Each `data-src/overlay/*.json` holds a Feature or FeatureCollection of recipes.
Geometry is always generated, never hand-written. See the synthetic
[fixture](../tests/fixtures/overlay.json) for a complete example.

```jsonc
{
  "type": "Feature",
  "geometry": null,
  "properties": {
    "id": "fictional",
    "wikidata": "Q999999990", // optional polity identity (Q followed by digits)
    "name_ko": "가상국",
    "name_en": "Fiction",
    "from": 1,                // inclusive
    "to": 2,                  // inclusive
    "replaces": [],           // Cliopatria Wikidata IDs
    "theory": null,           // theory ID for a toggle
    "confidence": 1,          // 1 conjectural, 2 moderate, 3 certain
    "sources": [
      { "title": "Document/source name", "url": "https://...", "license": "..." }
    ],
    "anchors": [
      { "kind": "place", "name_ko": "가성", "wikidata": "Q…", "source": "https://..." },
      { "kind": "river", "name_en": "Test", "name_ko": "모형강", "source": "https://..." },
      { "kind": "place", "name_ko": "나성", "wikidata": "Q…", "source": "https://..." },
      { "kind": "coast", "name_ko": "가상 해안" },
      { "kind": "place", "name_ko": "다성", "wikidata": "Q…", "source": "https://..." },
      { "kind": "gap", "note": "No evidence for this join" }
    ],
    "reviewed": false,
    "note_ko": "시험용 가상 자료"
  }
}
```

**Rules**
- Start with cited documentary descriptions. Include at least one source. Never guess
  coordinates or trace maps. `reviewed` becomes true only after human approval. Until then,
  confidence is at most 2.
- Optional `wikidata` links color, Korean name lookup, selection and the full
  Cliopatria polity span across border changes. Fall back to the recipe ID,
  `name_ko` and its own dates when unavailable. Only `replaces` hides base rows.
  The view changes with the epoch or the set of active recipe IDs.
- One Polygon exterior per recipe. Order at least three anchors cyclically. Closure
  is automatic. Every river, coast or gap must have a place immediately before and
  after it, including across the end of the list.
- A place resolves to one distinct Wikidata P625 point. Missing or conflicting
  coordinates stop the build. Natural Earth lines are sliced between the two
  nearest projections in travel order. Both must lie on the same LineString
  (including within a MultiLineString). Closed coasts use the shorter arc.
  Coast `name_ko` and `source` are optional.
- Match rivers by exact `name_en`. If ambiguous, specify `ne_id` from the error's
  candidate list. The pinned river GeoJSON lacks native IDs, so use `"row:N"`
  (zero-based feature index in this pin). Recheck pins on dataset updates.
- Only line slices are supported. Explicit gaps, adjacent places and connectors
  between places and projections use densified great circles and count as unsupported.
  Output properties add `unsupportedShare` (unsupported length / total spherical
  length) and `segments` with `unsupported`, inclusive ring vertex indices `start`
  and `end`, and zero-based `anchor` (the line, gap or destination of a direct join).
- `npm run build:data` writes `public/data/overlay/east-asia.geojson`.
  `NODE_ENV=production`, `node scripts/build-overlay.ts --production` and
  `npm run build` include only explicitly reviewed features. Rebuild data for dev.
  After building base data, `npm run review:overlay` plots all recipes in
  `docs/review/overlay/{id}.svg` against the Cliopatria epoch at `from`.
- Baseline follows Korean public education: curriculum documents and writing guidelines first,
  then content common to the authorized 『한국사』 textbooks. Where textbooks disagree, use a
  theory toggle or `confidence: 1`.
- Register each non-null `theory` in `data-src/theories.json`. The validated array is
  published as `public/data/theories.json`. Each group shares a Korean label and has
  one default. Each theory's inclusive years must cover its recipes.
- If only the removal is supported, a theory recipe may set `removeOnly: true`,
  `anchors: []`, confidence 1, a nonempty note and replacements, and no polity ID.
  It keeps null geometry. The review SVG frames the removed base outline.

### 4.4 Event data (`events.json`)

```jsonc
{ "id": "fall-of-western-rome", "year": 476, "region": "west", "title_ko": "서로마 제국 멸망",
  "lat": 41.9, "lng": 12.5, "summary_ko": "…", "source": "https://..." }
```
`region` is `east` / `west` / `other`. The panel shows events within ±25 years of the current
year, in two columns (East / West).

## 5. Repository layout (target)

```
honil/
  CLAUDE.md               # rules for Claude Code
  docs/PLAN.md            # this document
  data-raw/               # downloaded sources (gitignored, fetched by script)
  data-src/
    overlay/              # East Asia override GeoJSON, built from anchors (committed, human-reviewed)
    events/               # event sources (CSV or JSON)
  scripts/
    fetch-cliopatria.ts   # download sources
    build-epochs.ts       # epoch split + simplify + TopoJSON
    fetch-ko-names.ts     # Wikidata Korean labels
    validate-overlay.ts   # override rule checks
  src/
    main.ts
    globe/                # globe.gl setup, layer rendering
    timeline/             # slider, epoch lookup
    panel/                # polity info, event panel
    data/                 # loaders, merge logic (base + overlay)
  public/data/            # build output
  tests/
```

## 6. Phases and Tasks

### Phase 0 — Setup (0.5 day)
- [x] **0-1** `git init` + **public** GitHub repo with an MIT `LICENSE` (code only). Vite + TS project, ESLint/Prettier, Vitest. `.gitignore`
  covers `data-raw/`, `node_modules/`, `.DS_Store`, `*.bak-*`
- [x] **0-2** Read Cliopatria's `LICENSE.md` → record in `docs/licenses.md`: commercial use,
  redistribution of modified data, and the exact attribution text
- [x] **0-3** `fetch-cliopatria.ts`: download the zip → extract into `data-raw/`
- ✅ `npm run dev` shows an empty page, the source GeoJSON is local, and the license is documented

### Phase 1 — Globe + year slider (2 days)
- [x] **1-1** `build-epochs.ts`: collect all FromYear/ToYear boundaries into an epoch list →
  extract polities per epoch → simplify with mapshaper → write TopoJSON
- [x] **1-2** Unit tests: arbitrary year → correct epoch; boundary inclusion (FromYear/ToYear);
  negative (BCE) years. *(Write these before 1-1's lookup code — see CLAUDE.md.)*
- [x] **1-3** Render the globe with globe.gl; color current-epoch polygons per polity
  (stable across epochs: color = hash of Wikidata ID)
- [x] **1-4** Bottom year slider (3000 BCE – 2024), labels "기원전 108년" / "476년".
  While dragging, reload only when the epoch changes
- [x] **1-5** Hover a polity → name tooltip; click → side panel with name and span
- ✅ Dragging the slider end to end changes borders without stutter (epoch switch ≤ 200 ms).
  Average epoch file ≤ 300 KB

### Phase 2 — Korean localization (1 day)
- [x] **2-1** `fetch-ko-names.ts`: batch-fetch Korean labels for Cliopatria's Wikidata IDs →
  `names/ko.json`. Missing labels fall back to English and are listed in a `missing_ko` report
- [x] **2-2** For the top 200 `missing_ko` polities by area, add manual translations in
  `data-src/names-ko-manual.json`
- [x] **2-3** Whole UI in Korean, including a "동해" sea label
- ✅ At 500 BCE, 500, 1000, and 1500, all major polity names show in Korean

### Phase 3 — East Asia override (longest: 1–2 weeks)
- [x] **3-1** Audit how Cliopatria draws East Asia: screenshots at 100 BCE, 400, 700, 1000, 1400
  plus an issue list in `docs/east-asia-audit.md` (e.g. Goguryeo extent, the Four Han
  Commanderies, Balhae, Goryeo's northern border)
- [x] **3-2** Anchor tooling: fetch Natural Earth physical layers (rivers, coastlines) into
  `data-raw/`, plus a script that resolves place anchors (Wikidata coordinates) and assembles
  a polygon from an ordered `anchors` list. Per-period files go in `data-src/overlay/`.
  Also a review aid: render each polygon and its anchors as an SVG for the human reviewer
- [x] **3-3** `validate-overlay.ts`: required fields, ≥ 1 `sources`, ≥ 1 `anchors`,
  `from ≤ to`, valid polygons (no self-intersection), no overlap within the same theory in the
  same year, `confidence ≤ 2` when `reviewed` is false. Production build drops unreviewed
  polygons
- [x] **3-4** Merge logic: if an overlay exists for the current year, hide the Cliopatria
  polities in `replaces` and draw the overlay. With unit tests (tests first)
- [x] **3-5** First override data: Three Kingdoms (Goguryeo, Baekje, Silla, Gaya),
  Balhae / Unified Silla, Goryeo, early Joseon. 2–3 representative borders per period.
  Claude builds each from evidence (textbook-common description → anchors → polygon) with
  `reviewed: false`; the human checks the review screenshots and approves; Claude then records `reviewed: true`.
  One period per PR keeps reviews small. Balhae was withdrawn for thin evidence (see
  `docs/review/overlay-balhae-unified-silla.md`) and stays on the Cliopatria base for now
- [x] **3-6** Polity panel shows `note_ko`, `confidence`, and source links. Borders with
  confidence 1 are drawn dashed
- ✅ Validation passes in CI. At each period's representative year, the Korean peninsula and
  Manchuria render from reviewed overlay polygons

### Phase 4 — Theory toggle (2 days)
- [x] **4-1** `data-src/theories.json`: theory ID, name, description, sources
  (e.g. `nangnang-peninsula` peninsula theory, `nangnang-liaodong` Liaodong theory)
- [x] **4-2** Toggle UI that appears only within the relevant year range
  ("이 시기에는 학설이 나뉩니다")
- [x] **4-3** Default is the textbook theory. Store the selection in the URL query so it can be
  shared
- ✅ At 100 BCE, switching the toggle changes only the affected polygons, and each theory's
  sources show in the panel

### Phase 5 — East/West event panel (2 days)
- [x] **5-1** Write ~100 events (≈50 East, ≈50 West), prioritizing events in middle school
  『역사』 and high school 『한국사』/『세계사』. `summary_ko` is 2–3 sentences. Each event has
  ≥ 1 source URL (Wikipedia only as a secondary source for world history). Claude drafts, a
  human reviews in the PR
- [x] **5-2** Two-column panel on the right (East / West), events within ±25 years
- [x] **5-3** Click an event → jump to its year, rotate the globe to its location, show a pin
- ✅ At 476, the West column shows the fall of the Western Roman Empire and the East column shows
  contemporary events (e.g. King Jangsu of Goguryeo)

### Phase 6 — Polish and deploy (1 day)
- [x] **6-1** Mobile layout (panels become bottom sheets)
- [x] **6-2** Loading: load the first-screen epoch first, lazy-load the rest
- [x] **6-3** About page: data sources and license attribution, notice that "historical borders
  are approximate and vary by theory", error report link, origin of the name
- [x] **6-4** GitHub Actions: tests + overlay validation + build + deploy to GitHub Pages
  (CI sets `BASE_PATH=/honil/` for the build; local builds default to `/`)
- ✅ Works on desktop and mobile at the public URL. Attribution meets the license requirements

### Phase 7 — Late Joseon – modern era, misleading spots only
- [x] **7-1** 1945–1948: the base map labels southern Korea as the USA and northern Korea as the
  USSR. Show these as 미군정 / 소련군정 (or equivalent) with sources, not as US / Soviet territory
- [x] **7-2** 1910–1945: the peninsula shows as the Empire of Japan. Add a `note_ko` that this is
  일제 강점기 (forced annexation), with sources
- [x] **7-3** Survey the rest of 1455–2024 on the peninsula (labels, names, notes) and list any
  other misleading spot; fix the small ones, and record border work (e.g. 간도) as deferred
- ✅ At 1946, 1920, and 1960 the peninsula reads correctly to a student; no new border polygons

### Phase 8 — Overlapping fills (decided 2026-12-15)
Survey: docs/review/overlap-survey.md (7,499 overlapping row pairs; 99.9% of the overlap area is a
Cliopatria grouping drawn together with its own members, e.g. 946 오대 십국 시대 under 후진, 오월 …).
- [x] **8-1** Groupings: members keep their fills; a grouping is drawn only where its members do
  not cover it (group minus union of members, computed at build time), in a subdued fill that
  stays clickable. Clicks on member land select the member; the panel says which grouping it
  belongs to ("오대 십국 시대에 속해요"); selecting a member shows the grouping's outline. Update
  the Cliopatria change notice
- [x] **8-2** Overlay vs base on the peninsula (신라 × 당 676–681, 고려 × 요 983–993 / 996–1009):
  a reviewed overlay is not drawn over by other base rows; the panel notes that the base map
  draws that land as the other polity. Human review of the changed base display
- [x] **8-3** Review the remaining grouping-vs-non-member and polity-vs-polity overlaps (East Asia
  first, then the largest worldwide); fix only with sources, never by area or draw order
- [x] **8-3 follow-up** Restore omitted [shared border vertices](review/shared-borders.md) and test the rendered junction west of the Nakdong across periods
- ✅ 946 shows the eight member states with no double fill; no new blank land; slider timings stay
  within the Phase 1 targets

- [x] **8-4 coastal follow-up** Check rendered cap edges and coastal fills across all merged views, including the 1818 Seto Inland Sea. [Audit scope and limits](review/full-borders.md#coast-and-mesh-follow-up).
- [x] **8-4 follow-up** Retain the full Cliopatria contours for all countries. [Verify all epoch edges, overlaps, junctions and zoomed views](review/full-borders.md).

### Phase 9 — Usability (proposed 2026-12-16)
Survey: docs/ux/README.md (expert walkthrough, not a student test).
- [x] **9-1** Keep the disputed border visible on mobile: the theory sheet opens as a compact
  comparison (both choices plus a "설명과 출처" disclosure), and switching choices neither moves the
  map nor changes the disclosure (since 9-4 the map moves only when most of the
  changed border is off screen). Desktop keeps the explanation open
- [x] **9-2** Jump to a year: the year is a button that opens a number field with an explicit
  기원전/서기 choice. Invalid years show an inline, announced error and leave the map alone. The slider
  and its shortcuts are unchanged
- [x] **9-3** Make map selection discoverable: "나라 찾기" lists every polity drawn in the current
  year and opens the same details by keyboard, returning focus to the button on close. A small tip
  explains tapping and zooming until it is dismissed or a country is selected. The list is empty
  while a year's map is loading or has failed to load, so it never offers the previous year's rows
- [x] **9-3 follow-up** Add a keyboard-accessible sidebar toggle that expands the map and preserves the active tab
- [x] **9-4** Follow-up: the physical-device check on iOS Safari. It ran on 2026-12-26 and
  again after the fixes on 2026-12-28, when all 16 items passed ([results](ux/device-check.md)).
  Scope changed by the user on 2026-12-28: Android ran only on an emulator (2026-12-27), and
  neither a physical Android phone nor the five participants were tested. Feedback from real
  users after release replaces both; each problem reported becomes a new task
- [x] **9-5** Measure why year changes feel slightly slow on an iPhone 15 Pro Max and plan the fix.
  The 200 ms target holds before 1500 and is missed after it, because the coast fit runs again on
  every change ([measurements and plan](year-change-speed.md))
- [x] **9-6** Store the fitted outlines from 1500 on and load them instead of fitting in the
  browser. Year changes there are two to four times as quick with the same map. 1936, 1942 and
  1946 still take 210–290 ms on the test machine; check on an iPhone whether that matters
- [x] **9-7** Correct small pieces that the source gives to the wrong country or in the wrong years.
  A scan of every period found 1,935 detached pieces and 298 enclosed blanks, most of them real.
  Thirteen rules in `data-src/source-fragments.json` fix the ten clear errors (Lindau, Qingdao, Hong
  Kong, the Panama Canal Zone, two cells on the Durand Line, coastal Bangladesh, Menton, Shamailiyah,
  French India, a Western Jin cell in Korea) and continue Liechtenstein to 2024. The user approved
  the previews on 2026-12-28
- [x] **9-8** Fill the uncoloured border cells and gaps, and sort the leftover pieces. Rules in
  `data-src/source-fragments.json` fill 132 single-cell places and the gaps in 1946–48 northern
  Greece, 1956–60 Yemen and 1853–55 Shamailiyah from the neighbouring years or the longest shared
  border, and return six stray German dots of 1940–43. `data-src/overlay-leftovers.json` joins the
  Liao strips on the coast of Goryeo (983–993, 996–1009); lines inside Joseon in 1636–39 are no
  longer drawn. Other single-cell dots, lakes, Kashmir, older blanks over 120 km² and blanks the
  source leaves open (many in 1936–44) stay as they are. The user approved the previews on
  2026-12-28; most of the 132 places were checked by area only, not by eye. All 132 were opened in a
  browser on 2026-12-31 ([record](review/blank-cells.md)): ten cells get the owner that the known
  border gives, and four lose a stray line. The user approved the preview that day
- [x] **9-9** Show city-sized zones that the source inflates (Tianjin, Berlin, Gibraltar, Macau and
  others) as small markers, and say where outlines are only approximate. 23 zones in
  `data-src/small-zones.json`, from 1500 on; holders and years follow the source. Land around the
  Gold Coast forts stays blank, because nothing shows who held it. Belgium 1915–18 and Italy 1944
  and 1946 have only Tianjin in the source, so only the marker names them. Saint Martin is divided
  along the present border (`data-src/island-splits.json`); 1805–10 and years with one holder stay
  as drawn, and Anguilla is blank in the divided years. The user approved the previews on 2026-12-29
- [x] **9-10** Show China as one Republic of China in 1917–29, where the source leaves part of it blank
  and calls the rest Kuomintang, and return Fujian from Japan in 1920–23. The outline starts from
  1916. Warlord borders are not drawn for lack of evidence, so the Northern Expedition does not show,
  and Mongolia stays blank in 1920–21 as in the source. Tianjin concession cells
  that the source drops go to China. The user approved the previews on 2026-12-30
- [x] **9-11** Cut the work of the slowest year changes (1936, 1942, 1946) without changing the map. The
  script steps take 39–47% less time on the same machine. On the M1 Pro, before 9-12, 1942 (155 ms) and
  1946 (188 ms) met the 200 ms goal; 1936 (219 ms) missed it
  ([measurements](year-change-speed.md#on-the-m1-pro))
- [x] **9-12** Carry every country to the coast in every year, and close the narrow slits between
  countries. The coast fit covers all years instead of 1500–2024. Blank ground under 12 km wide
  between countries goes to the nearest one (from 1946 along the present border), and ground under
  20 km wide between one country and the sea goes to that country, which changes the rule of
  2026-12-21. Wider blanks and the islands that the source leaves out from 1914 on stay grey
  ([record](review/coasts.md))
- [ ] **9-13** Give the islands that turn grey from 1914 on their owner in each period. 53 island
  groups cover 505 of the 508 islands; about 30 stay grey for a few years where no source settles
  the owner. Waits for the user's approval of the groups ([record](review/islands-1914.md))

Reviewer checks in Chrome, passed 2026-12-16:
- 360 and 390 px wide: both Silla lines compared in the prepared 676 view
- 360 px wide: switching theories at 100 BCE and 490
- 1280 px wide: clicking Silla on the map
- 390 px wide: year bounds and the inline error; selecting Silla by keyboard and focus return on close

Exit criteria:
- In the prepared 676 view at 390×844 and 360×740, both Silla lines can be compared without
  dragging or closing the choices (passed in the reviewer check above)
- At least four of five participants complete each task unaided (not tested; dropped from the release check, see 9-4)

### Phase 10 — Integrated interface (2026-12-16)
Approved visual references: docs/ux/directions/ (index.html, 1366proposal.jpg, 390proposal.jpg).
One cohesive change; no historical data changed.
- [x] **10-1** One navy and gold set of colors, type, spacing and controls for the globe, dialogs
  and About page
- [x] **10-2** Persistent header: 혼일, a prominent "나라·사건 찾기", 조작법 (help) and 소개 (about).
  Country results name the year they belong to
- [x] **10-3** Desktop: one panel beside the map with 사건 / 나라 / 학설 비교 tabs and full-width
  details. A label on the map names the applied theory and opens the comparison
- [x] **10-4** Mobile and portrait tablets: the map sits above a collapsible sheet instead of behind
  it, so a selected pin stays at the center of the visible map. Every tab has the same height, so
  switching theories does not move the map. Short landscape screens keep the side panel
- [x] **10-5** Slim year bar with endpoints and a shortcut disclosure on desktop; on phones the
  slider has its own full-width row. Keys and year entry are unchanged, except that plain Left and
  Right switch tabs while a tab has focus
- [x] **10-6** Events: one full-width detail above the same-period list. East and West stand side by
  side only when both have events; otherwise one list and a line naming the missing side
- [x] **10-7** Keyboard, focus and layout review in a browser. Automated tests cover tabs, focus
  return, Escape and shortcut guards. The event pin is hidden while 나라 or 학설 비교 is open, so its
  title does not cover the borders, and returns with the 사건 tab, also when the sheet is folded

Reviewer checks in Chrome, passed 2026-12-16:
- 1366×800 and 390×844: home, search, event and country
- 360×740, 844×390 and 1024×768: pin and event title visible together
- The help and year popovers exclude each other; focus on mobile
- East/West comparison at 475/476, and 1946
- Theories at 100 BCE, 490 and 676
- Keyboard use and axe scans

Not tested in this phase: a physical phone, or any student or teacher. An iPhone was checked later (see 9-4).

### Phase 11 — Historical geography layers (proposed 2026-12-16)

**Handoff to Claude.** Start with **11-1 only**. Read `CLAUDE.md`, §§4–6 of this plan,
`docs/licenses.md` and `docs/data-notes.md`. Work one task per PR. The priorities, defaults
and examples below are proposals. No new historical claim, dataset or release is approved
by this plan. Keep Phase 10's map, tabs, keyboard controls and mobile sheet intact.

**Learning goal.** A student can follow a river across borders, identify a capital for
the selected year, find its modern counterpart and check the evidence without losing
the map. Start with a small end-to-end example on the Korean peninsula before expanding.

**Scope.** Selected major rivers worldwide, then a curated set of places and dated capital
records in Korea and East Asia. Reuse existing sea names and fixed Korean Dokdo label.
Keep borders, ownership, historical theories and event data unchanged. Defer relief,
mountains, trade routes, fortresses, reconstructed historical channels and a worldwide
capital catalogue to separate proposals.

#### Delivery sequence

- [x] **11-1 · Inventory and evidence.** See [inventory and baseline](review/geography-inventory.md).
  Trace the pinned Natural Earth 1:10m river and
  lake centerlines and Wikidata place cache in `scripts/overlay/sources.ts`. Inspect
  `scripts/build-seas.ts`, `data-src/places-ko.json`, `src/data/loader.ts` and
  `src/globe/globe.ts`. Check whether the cached geometry contains complete courses,
  branches and usable identifiers. Record candidate, coverage, source URL, version,
  license, attribution, gaps and disposition in `docs/review/geography-inventory.md`.
  Propose a pilot with the Han River, one documented capital transition and one
  place-name change. Identify sources for each date and location separately. Capture
  the Phase 10 baseline for load, slider changes and map interaction. Deliver the
  inventory, pilot list and baseline before changing the build or UI.
- [x] **11-2 · Layer controls.** Add a compact Korean “지도 표시” control that avoids
  the theory badge and selected pin. Group “강·하천”, “수도”, “주요 도시” and
  “바다 이름”. Offer “당시 지명 / 현대 지명” when dated records exist. Expose only
  available layers. Start with seas on, rivers and capitals automatic by zoom, other
  cities off. Provide reset, keyboard access, Escape and focus return. Preserve choices
  across year changes and handle unavailable local storage. Keep search, tabs and the
  fixed Dokdo label usable. Test with fixtures before real data is available.
- [x] **11-3 · River geometry.** Build the pilot from pinned source segments, then
  expand to verified major rivers. Candidates include 압록강, 황허강, 양쯔강 and
  나일강. Keep separate segments separate across gaps. Simplify per zoom level and
  generate label anchors. Draw subdued blue lines distinct from borders. Show
  “현대 하천을 기준으로 표시하며, 과거 물길과 다를 수 있습니다.” in layer help
  and river details. Never use these display lines to change historical boundaries.
  Test continuity, island/coast intersections, missing segments and selection of
  the underlying country.
- [x] **11-3 follow-up** Align land and rivers to the same source scale, bound parallax and [check outlets](review/geography.md#coast-and-river-alignment).
- [x] Extend the [detailed coastline](review/geography.md#worldwide-coastline) worldwide, independent of river visibility.
- [x] Preserve [outlets at both zoom levels](review/geography.md#outlet-alignment-at-both-zoom-levels) and suppress offshore border artifacts.
- [x] **11-4 · Places.** Add source-backed Korean names, aliases, coordinates,
  uncertainty and stable place IDs for the pilot, then expand the reviewed list.
  Reuse coordinates where justified. Keep historical sites distinct from modern
  administrative centers when they differ. Show a readable place detail with source
  links, a modern reference if known and a return to the previous selection.
- [x] **11-5 · Dated names and capitals.** Store name periods and capital roles
  separately. Link roles to the correct polity and place. Support concurrent capitals,
  changes of location and gaps. Check the year before, at and after each transition.
  Distinguish a capital from a city by symbol and text as well as color. Show the
  selected name first and its counterpart in details. If historical evidence is
  missing, omit the historical label or explicitly mark a modern reference.
- [x] **11-6 · Zoom and label collisions.** Use the existing altitude range 0.08–3
  and actual visible canvas size. At world scale keep existing geographic context.
  At regional scale add major rivers and capitals. At local scale add cities and
  river names. Tune thresholds from screenshots and avoid flicker near cutoffs.
  Reserve space for the active pin, selection, Dokdo and theory control. Resolve
  other overlaps deterministically, prioritizing capitals over ordinary cities.
  Cull far-side labels. Recheck after rotation, resize, tab switch and sheet collapse.
- [x] **11-7 · Search and navigation.** Extend the existing picker with “지명” for
  places, capitals and named rivers. Retain country and all-year event search.
  Match aliases, Korean spacing and decomposed Hangul. Show type, applicable period
  and region for ambiguous results. Selecting a place or river keeps the year and
  centers its location. Offer an explicit dated jump when the user chooses a past
  capital role. Do not silently change the year, theory or saved layer settings.
  Keep a searched location visible temporarily even if its layer is off.
- [x] **11-8 · Review and release checks.** See the [review and screenshots](review/geography.md). Verify the matrix below, record evidence
  in `docs/review/geography.md`, update About and license notes and list untested
  scenarios. Compare against 11-1 using the same browser, device and camera.
  Report historical uncertainties, performance changes and remaining coverage gaps.

#### Data and rendering decisions

| Record | Proposed minimum fields | Validation |
| --- | --- | --- |
| River | ID, Korean name, aliases, source segment IDs, rank, label anchor, source URL | Traceable geometry, valid coordinates, no invented joins |
| Place | ID, coordinates, coordinate source, modern name if known, aliases, rank | No duplicate IDs, explicit location uncertainty |
| Historical name | Place ID, Korean name, from/to, source URL, notes | Inclusive years, no year zero, explain overlapping alternatives |
| Capital role | Place ID, polity ID, role, from/to, source URL, confidence notes | Resolvable references, supported dates, no guessed continuity |

Use Korean public or academic sources first for historical assertions. A modern coordinate
alone cannot establish a historical name, location or capital period. Cite every new fact
in the same change. Leave disputed or inadequately sourced candidates out of the default
layer and record them for review. Follow the existing approval rules for any separate
overlay work.

Write transform and lookup tests first. Keep authored records in `data-src/` and generate
assets through `scripts/`. Never hand-edit `data-raw/` or `public/data/`. Load geography
independently of the initial epoch. Cache static geometry across year changes. In
`src/globe/globe.ts`, compose river paths with border and selection paths, and place
labels with sea labels, Dokdo and the event pin. Existing `pathsData` and
`htmlElementsData` calls replace their collections. Test that updates keep all of them.

#### Exit checks

| Area | Required evidence |
| --- | --- |
| Historical accuracy | Source table, reviewed pilot screenshots, transition tests including 1 BCE → 1 CE, no invented names in gaps |
| Map behavior | World, regional and local views, zoom endpoints, river continuity, label collisions, country clicks, layer reset and missing-data fallback |
| Learning flow | Search → locate → read sources → change year → compare names and capitals. Recheck 475/476 events and 676 Silla theory switching |
| Layout and accessibility | 360×740, 390×844, 844×390, 1024×768 and 1366×800. Keyboard-only navigation, touch, focus return, contrast and readable markers. Record real devices separately from emulation |
| Performance | Retain Phase 1 epoch switching ≤200 ms and average epoch file ≤300 KB. Report extra compressed bytes, first-map readiness and pan/zoom frame times with layers on and off |
| Regression | Typecheck, lint, format check, tests, data and review validators, production build under `/honil/`. Confirm optional geography failures leave map, events and search usable |

### Phase 12 — Terrain and historical trade routes (proposed 2026-12-16)

**Handoff to Claude.** Read `CLAUDE.md`, Phase 11 and its review notes first. Begin with
**12-1 only**. Work one task per PR. During planning, verify what Phase 11 actually
delivered. Reuse its layer controls, source records, place IDs, label placement and
search wherever available. Record missing dependencies before starting implementation.
The candidate features and display defaults below are proposals.

**Learning goal.** A student can compare the terrain around a river, city or pass with a
documented trade route, change the year and tell which parts of the route are known,
approximate or unknown. The interface should distinguish physical geography from
historical evidence and avoid suggesting that terrain alone explains a historical event.

**Pilot.** Start with one mountainous area in Korea for relief and label tests. For routes,
choose a short, well-documented land corridor with a pass and at least two identifiable
stops. Consider a Silk Roads segment if the evidence supports it. Add one maritime example
only after the land example passes review. Avoid promising complete world coverage.
Leave fortress catalogues, reconstructed ancient landscapes, animated journeys and route
finding for later proposals.

#### Delivery sequence

- [x] **12-1 · Source and feasibility review.** Inventory elevation data, named peaks,
  mountain ranges, passes, ports and historical trade itineraries. Record URL, license,
  redistribution and attribution terms, resolution, date, geographic coverage and gaps
  in `docs/review/terrain-routes-inventory.md`. Check the Phase 11 renderer, mobile
  performance and asset sizes. Deliver a pilot shortlist, evidence table and estimated
  transfer, texture memory and build costs. Flag any unresolved rights or dating issues.
- [x] **12-2 · Relief prototype.** Compare the current globe, shaded relief and a small
  elevation-displacement prototype at identical cameras. Test whether relief remains
  visible through country fills. Verify coastlines, rivers, borders, labels, pins and
  country hit testing at both zoom limits. Record the choice and screenshots. Prefer
  shading if displacement breaks alignment, picking or interaction budgets. Describe
  shaded relief and actual 3D terrain accurately in Korean.
- [x] **12-3 · Terrain layer.** Add “지형” to the existing layer control, initially off.
  Generate versioned assets from pinned inputs through `scripts/`. Load on demand,
  cache across year changes and release unused GPU resources. Preserve political colors,
  border styles and selected outlines. For displacement, apply a common surface model
  to all map features and report any vertical exaggeration. Provide a flat fallback
  on unsupported devices or load failure.
- [x] **12-4 · Mountains and passes.** Add a curated set of Korean labels for ranges,
  peaks and passes. Treat a range as an area or a sourced axis rather than a precise
  political boundary. Reuse place search and label priorities. Show names at suitable
  zoom levels, keep peaks and passes distinguishable without color and link each detail
  to its source. Identify modern terrain as a reference when viewing past centuries.
- [x] **12-5 · Dated route records.** Model networks as branches of individually sourced
  segments. Record stops, transport mode, evidence, direction when known and periods
  of activity. Allow several periods and alternate branches. Distinguish evidence for
  stops from evidence for the intervening path. Test inclusive dates, gaps, overlapping
  branches and the 1 BCE to 1 CE transition before writing lookup logic.
- [x] **12-6 · Route display.** Add “교역로”, initially off, with land and sea filters.
  Draw only segments supported for the selected period. Where sources support a broad
  corridor, show it as approximate with a legend. Where only stops are known, display
  the stops without inventing a connecting line. Distinguish routes from rivers,
  disputed borders and selection outlines. Keep country clicks and map gestures usable.
- [x] **12-7 · Search and learning flow.** Add terrain and route results to the existing
  picker. Show period, mode, stops, evidence and sources in the shared detail panel.
  Selecting a route outside its documented period offers an explicit year jump.
  Selecting a stop preserves the route context and provides a way back. Link events
  only where a source establishes the connection. Restore prior layer settings when
  temporary highlights close.
- [x] **12-8 · Review and release checks.** Compare the pilot with Phase 11 on the same
  devices, cameras and years. Record screenshots, performance, evidence gaps and any
  deferred features in `docs/review/terrain-routes.md`. Update About and licensing notes.
  Expand coverage only after the pilot meets the checks below.

#### Evidence and data contract

| Record | Proposed minimum fields | Validation |
| --- | --- | --- |
| Terrain asset | Source, version, hash, bounds, resolution, elevation units, no-data value, license | Reproducible conversion, no seams, missing data handled explicitly |
| Landform | ID, type, Korean name, aliases, anchor or geometry, source URL, display rank | Valid coordinates, supported extent, no duplicated Phase 11 places |
| Route | ID, Korean name, aliases, description, branch IDs, source URLs | Unique identifiers, resolvable references, no implied single permanent path |
| Segment | ID, stop IDs, mode, activity periods, date precision, spatial evidence, optional geometry, source URLs | No year zero, reversed dates, unsupported joins or invented direction |

Use historical sources for routes and contemporary geodata for geographic reference.
Do not infer a route from a modern road, shortest path or terrain model. Keep broad
date estimates visibly approximate. Exclude undated segments from year-specific claims.
Use the existing project source and approval rules. Keep political overlays independent
of the new layers and leave raw downloads and generated assets under script control.

#### Exit checks

| Area | Required evidence |
| --- | --- |
| Learning flow | Find a pass, inspect relief, open a route, inspect a stop and its sources, change year and return to the original view |
| Historical accuracy | Check each pilot segment before, during and after its supported periods. Missing evidence must never turn into a continuous route |
| Rendering | Compare layers off, terrain only, routes only and both on. Check coastlines, rivers, labels, country selection, event pins and historical theory switching |
| Mobile and accessibility | Repeat the Phase 11 viewport matrix. Verify visible map targets, keyboard navigation, touch, non-color cues, readable legends and source access |
| Performance and recovery | Preserve Phase 1 targets. Measure cold load, added bytes, GPU memory where available and frame times. Exercise repeated toggling, failed downloads and unsupported terrain |
| Regression | Run project checks, new data validators and production build under `/honil/`. Verify Phase 11 remains usable with both new layers disabled |

### Phase 13 — Historical coverage

Scope for the first expansion. Require tests and independent review between steps. Keep new events pending human editorial review until explicitly approved. No automatic approval of territorial interpretations.

- [x] **13-1 · Inventory.** Count regional and chronological gaps, identify panel and geometry risks. See [audit](review/coverage.md).
- [x] **13-2 · Korean history.** Add at least six sourced events across periods.
- [x] **13-3 · East Asia.** Add at least four events covering China and Japan.
- [x] **13-4 · World history.** Add at least six events, including African and Latin American perspectives.
- [x] **13-5 · Country profiles.** Add sourced origins, endings and capital histories for the Three Kingdoms, Balhae, Goryeo and Joseon.
- [x] **13-6 · Error review.** Check event locations, chronology, shared boundaries and historical versus dataset periods. Do not alter disputed polygons without review.
- [x] **13-7 · Cross-check.** Reconcile source titles, dates and pins. Supply a human review sheet.
- [x] **13-8 · Regression.** Check search, event pins, profiles, mobile and desktop layouts, data validators and production build. Record review status separately from software verification.

### Phases 14–16 — Road to 1.0

Target a 1.0 release candidate after Phase 16. Ship each phase independently.
Use the existing single globe as the default throughout. Keep Phases 17–19 subject
to student and teacher feedback. Measure reliability and performance in every phase.

#### Required workflow for every numbered step

1. Start only the next unchecked step, in order from 14-1 through 16-8. For the
   first step of a new phase, confirm the preceding phase's final approval.
   Write failing Vitest cases before changing transforms or lookups.
2. Run the **Test** checks on that step and the relevant existing suites on Node 26.
   For planning or research steps, run the specified baseline or evidence checks.
   Rebuild data after data changes. For UI or geometry changes, inspect affected
   years in a browser and capture before and after views, including zoom and rotation
   when the map changes. Record failures, warnings and any untested views.
3. Open a **separate review session** for that step. Give the independent reviewer
   the step ID, acceptance criteria, exact diff or revision, commands, results,
   screenshots and sources. Ask them to inspect the changes and independently
   reproduce the critical checks. Record the verdict and evidence in the phase log.
4. **Stop until the reviewer explicitly approves that step.** Fix findings, rerun
   affected checks and send the revised work back for review. Silence, a passing
   suite or approval of another step cannot close a step. Reopen affected steps if
   later changes invalidate their evidence. Check the box only after approval,
   then proceed. This also applies to each phase's final step.
5. Keep human editorial approval separate. Request human review for events and
   manual translations. New or materially changed overlay recipes start with
   `reviewed: false` and confidence ≤2. Only explicit user approval of the exact
   previewed recipes permits promotion. Keep drafts out of release builds.
   Technical approval does not authorize merging, deployment or a version tag.

Use one log per phase under `docs/review/` named `comparison.md`, `playback.md`
and `country-histories.md`. For each step record the tested revision, expected
and observed results, reviewer session, findings, fixes and final verdict.
Link evidence to the step, including source URLs for new historical claims.
Use the following table in each log. Keep the verdict pending until the step's
deliverable works as described and all its required checks pass.

| Step and revision | Expected and observed behavior | Commands and evidence | Reviewer session | Findings and retest | Verdict |
| --- | --- | --- | --- | --- | --- |
| Step ID and commit or diff | Acceptance criteria and results | Test output, screenshots, sources | Independent session ID | Fixes and new results | Pending, changes requested or approved |

#### Shared exit checks for 14-8, 15-8 and 16-8

- **Build and data.** On Node 26 run `npm run build:data`, `npm run typecheck`,
  `npm run lint`, `npm run format:check`, `npm test`, the `validate:overlay`,
  `validate:events`, `validate:geography`, `validate:trade` and `validate:reviews`
  npm scripts, any new validators, `BASE_PATH=/honil/ npm run build` and
  `git diff --check`. Exercise the production preview under `/honil/`.
  Investigate new warnings and distinguish existing ones in the log.
- **Interaction.** Repeat the Phase 11 matrix at 360×740, 390×844, 844×390,
  1024×768 and 1366×800. Cover keyboard, touch, focus return, screen reader
  labels, reduced motion and cues independent of color. Separate emulation
  from physical devices. Test search, year input, event pins, sidebar and
  mobile sheet, theory choice, terrain, trade, rivers and coastlines.
- **Performance.** Compare the previous approved build and the candidate on
  the same device, cameras, years and cache state. Retain the Phase 1 targets
  of ≤200 ms per epoch switch and ≤300 KB average epoch file. Report cold load,
  compressed bytes, frame times and available memory measurements separately.
  Exercise 20 enter/exit cycles, delayed and failed downloads and recovery.
  Investigate accumulating listeners, timers, renderers or retained data.
- **Decision.** Require passing checks, reproducible evidence, resolved blocking
  findings and independent approval. Report coverage gaps explicitly. Do not
  count skipped or unavailable checks as passed. Update Korean help and About,
  attribution and licensing when behavior or sources change.

### Phase 14 — Compare two years

**Goal.** Compare two dates from the same viewpoint, inspect the evidence for
a change and return to the original map. Support two linked views on wide screens
and an A/B switch on narrow screens or constrained hardware. Keep comparison
of years distinct from the existing comparison of historical theories.

- [x] **14-1 · Baseline and design.** Trace year selection, camera updates,
  URL writes, loading and panel ownership from `src/main.ts`. Sketch desktop,
  mobile and fallback layouts. Record baseline costs and pick the layout
  breakpoint from measurements. **Test** capture the same camera at 475/476,
  538/660 and 675/676. Run camera, epoch, theory and layer tests.
- [x] **14-2 · Comparison state.** Model years A and B, active side, shared
  camera and the original view. Start A at the current year and B at the next
  selectable year, using the previous year at the upper bound. Allow equal
  years and swapping. Preserve existing links and add an optional second year.
  On a direct comparison link, use A as the return view.
  **Test** round-trip links, invalid dates, slider limits, 1 BCE → 1 CE, equal
  years, double swap and cancel restoring the original view.
- [x] **14-3 · Independent loading.** Give each side its own request revision
  and selection state. Share immutable assets and deduplicate in-flight loads.
  Resolve overlays and theories for each date. Mark stale views and prevent
  interaction with outdated features. **Test** force out-of-order responses,
  same-epoch updates, one failed side, retry, exit during load and 675/676
  with both available interpretations on the applicable side.
- [x] **14-4 · Linked rendering.** Synchronize rotation and zoom from either
  side without camera feedback loops. Keep year labels visible and share layer
  preferences. Dispose of the second renderer on exit. **Test** drag and zoom
  from both sides, cross the date line, resize, change layers and compare
  stable landmarks at world, regional and local scales. Check for drift,
  floating rivers, coastline seams and duplicate callbacks.
- [x] **14-5 · Selection and evidence.** Route the slider, search, event pin and
  country details to the active side. Identify the side in the panel. Match
  entities by stable ID and reviewed mappings only. **Test** select Baekje
  before and after its coverage ends, Goryeo in 1259/1260 and Silla in
  681/682. Verify missing coverage never implies extinction and an inactive
  selection cannot overwrite the active panel.
- [x] **14-6 · Documented changes.** Pilot sourced highlights for the 475/476
  and 1391/1392 transitions. Link each explanation to the supporting event
  or historical source, date range, participating IDs and interpretation.
  Use outlines and text. Limit area fills to supported geometry. Suppress
  territorial claims for gaps, incompatible theories or uncertain matches.
  **Test** compare identical years, reverse A/B, change theory and remove
  evidence. Check that a mesh difference alone cannot create a historical
  claim. Review each proposed highlight against its source.
- [x] **14-7 · Mobile and recovery.** Use one renderer for the A/B switch.
  Preserve zoom and orientation across switches. Offer this mode if a second
  context fails. Provide accessible side labels, swap and exit controls.
  **Test** force context failure, switch while loading, rotate the device,
  fold the sidebar and navigate by keyboard and touch. Verify both dates and
  evidence remain reachable without covering the controls.
- [x] **14-8 · Regression and approval.** Run the shared exit checks. **Test**
  enter from a shared single-year URL, compare, select, swap, reload a
  two-year URL, return to single view and confirm the original link still
  works. Record separate costs for one and two renderers. Require independent
  approval of the comparison log before beginning Phase 15.

### Phase 15 — Timeline playback

**Goal.** Play a chosen interval forward at adjustable speed and stop at
selected events. Start paused. Keep playback on the single globe for this
release. Entering comparison pauses playback and preserves the current year.

- [x] **15-1 · Playback contract.** Document the slider, `stepYear`, epoch
  switcher, overlay changes, event filtering and URL synchronization.
  Define stopped, playing, waiting, paused, completed and error states.
  **Test** replay 475–476 and 660–676 manually. Run year, epoch and event
  tests. Record expected dates, events and visible boundaries as fixtures.
- [x] **15-2 · Range and clock.** Build a clock independent of rendering.
  Count selectable years with no year zero. Offer 1, 5 and 10 years per
  second initially. Include both endpoints, reject reversed ranges and
  finish a single-year range immediately. **Test** use fake timers for
  2 BCE → 2 CE, slider limits, rate changes, pause/resume, restart, long
  frames and exact completion without overshooting.
- [x] **15-3 · Map readiness.** Coordinate playback with actual year rendering.
  Wait for required data, discard obsolete responses and limit speculative
  loads. Update dates and event state even when the boundary mesh is reused.
  **Test** delay an epoch, fail and retry, seek during a pending request and
  cross a theory or overlay change inside one epoch. Confirm the displayed
  date, selectable boundaries and event panel agree.
- [x] **15-4 · Event stops.** Allow a chosen event list and an option to pause
  at every event. Source any curated major-event list explicitly. Stop at
  exact event years, group simultaneous events and let the user resume once.
  **Test** traverse 660, 668 and 676 at maximum speed. Cover events at
  either endpoint, two events in one year, empty ranges, the existing nearby
  event window and a frame that crosses multiple stops.
- [x] **15-5 · Controls and navigation.** Add Korean range inputs, play,
  pause, restart, rate and stop controls. Manual year changes, search,
  opening a detail and comparison pause the clock. Keep the current year
  shareable without writing every frame. **Test** combine slider, shortcuts,
  search, pin selection, comparison entry/exit, reload and browser navigation.
  Verify no unexpected restart or duplicate history entries.
- [x] **15-6 · Accessibility and interruptions.** Pause on hidden tabs,
  lost rendering context or failed data. Require intentional resume. Support
  reduced motion and announce stops without reading every frame. **Test**
  background the page, return after a long delay, retry offline, use keyboard
  only, inspect announcements and rotate a phone during an event stop.
- [x] **15-7 · Endurance.** Bound caching and clean up work on cancellation.
  **Test** run 475–676 twice at maximum speed with stops off, then repeat
  with stops on. Compare cold and warm runs, actual speed, wait time, frame
  times and memory. Repeat start/stop 20 times and verify one active clock,
  no missed stops and no work after exit.
- [x] **15-8 · Regression and approval.** Run the shared exit checks. **Test**
  play to a stop, inspect its source, resume, change speed, finish, compare
  two dates and return to manual control. Confirm playback stays off on
  first load and after a reload. Require independent approval of the playback
  log before beginning Phase 16.

### Phase 16 — Country histories and 1.0 candidate

**Goal.** From a country, follow its dated capitals, events, boundary changes
and documented relationships. Start with the six Phase 13 profiles. Preserve
the existing panel for countries without a history. Do not infer succession
from similar names, geographic overlap or adjacent dates.

- [x] **16-1 · Coverage and identity.** Inventory Goguryeo, Baekje, Silla,
  Balhae, Goryeo and Joseon against profile IDs, aliases, events, capital
  markers, overlays and base epochs. **Test** run profile and selection tests,
  reconcile all six records, check Unified Silla and the Goryeo coverage gap,
  and list missing citations or ambiguous links before editing.
- [x] **16-2 · Data contract.** Define stable IDs, date precision, inclusive
  intervals, capital references, linked event IDs, sources, confidence and
  review status. Separate historical dates from map availability. Add a
  validator to the data build and CI. **Test** reject duplicates, year zero,
  reversed intervals, missing references, unsafe URLs and unsupported exact
  coordinates. Preserve traditional dates and explicit uncertainty.
- [x] **16-3 · Sourced chronologies.** Extend the six accounts in
  `data-src/`. Reuse approved events by ID. Record capital moves and
  historically supported starts and endings with a URL for every new fact.
  **Test** reconcile each chronology with its sources, including 475/538
  Baekje, the approximate Balhae move, Goryeo's return to Gaegyeong and
  1897/1910 Joseon. Check adjacent years and unknown dates. Prepare human
  review sheets for new events or manual translations.
- [x] **16-4 · Country timeline.** Add an accessible chronological list to
  the country panel with distinct labels for traditional dates, historical
  accounts and map coverage. Retain original names, confidence and evidence.
  **Test** inspect every profile, switch to Gaya, change years through a gap
  and open sources on the mobile sheet. Verify no stale account or hidden
  warning, and no precise pin for an unlocated capital.
- [x] **16-5 · Map and event links.** Link a dated entry to its year, available
  marker, event detail and source. Preserve the previous view for return.
  Offer history search even if the country is absent at the current date.
  **Test** find Goryeo in 1300, inspect the gap and jump to a supported year.
  Follow Baekje's Sabi entry to 538 and back. Check a record with no map
  geometry or event and verify the text remains accessible.
- [x] **16-6 · Territory and succession.** Reuse approved Phase 14 comparisons.
  Store each relationship with its type, direction, date precision, evidence
  and competing interpretations. Keep shared identity, state succession and
  contested claims distinct. **Test** check Silla's alias, the Goryeo–Joseon
  transition, multiple interpretations and an unsupported relationship.
  Verify missing evidence suppresses the claim and no link creates a border.
- [x] **16-7 · Integrated learning flow.** Let the reader compare supported
  milestones or open a playback range from a history, initially paused.
  **Test** follow a profile → event → comparison → playback stop → source →
  original profile. Check focus, selected year, camera, theory and scroll
  restoration. Repeat with missing data, rejected drafts and a non-pilot
  country. Capture desktop and mobile evidence.
- [x] **16-8 · 1.0 readiness review.** Run the shared exit checks and repeat
  the Phase 14 and 15 end-to-end flows. **Test** validate the full six-country
  source matrix, production exclusions, attribution and older shared links.
  Record unresolved risks, tested platforms, rollback steps and a release
  recommendation. Require independent final approval and all applicable human
  reviews before recommending 1.0. Keep release and deployment decisions separate.

### Before 1.0 — Worldwide boundary rebuild

Follow the [detailed plan and approval checklist](review/boundary-rebuild.md).
The previous geometry audits are baselines. Keep this work open until every
country, period, interpretation and component has a recorded disposition.
Since 2026-12-20 the remaining work runs one whole period at a time (R1–R4),
fixes defects visible at maximum zoom and replaces exhaustive screenshots with
changed views, fixed cases and a sample. Obtain explicit approval from a separate
review session for each period and for the final audit before advancing.
Publish unsupported frontiers as known limitations; they alone do not block 1.0.
Keep historical recipe approval and release authorization separate.

- [x] **B01–B03** Inventory all views and source rows, reproduce failures and qualify dated sources.
- [x] **B04–B05** Build shared geometry and independent coverage tests, then prove them on regression cases.
- [x] **B06–B09** Rebuild coasts, inland frontiers, islands and disputed or composite territories.
  Approved with holds. Coasts of 1500–2024 were rebuilt; inland borders follow the source. Periods since 2026-12-20:
  - [x] **R1** 1800–1913, starting with the reported 1818 Mediterranean and Seto views
  - [x] **R2** 1946–2024
  - [x] **R3** 1914–1945
  - [x] **R4** 1500–1799
- [x] **B10–B12** Reconcile all batches, verify production rendering and obtain independent final approval.
  Technically approved at b3a0570 ([report](review/boundaries/final.md)). The 200 ms goal for year changes is missed.
  The user approved `nazi-germany-raster-1936` and the release on 2026-12-24.

### Before 1.0 — Ulleungdo and Dokdo

- [x] Show both islands with their Korean owner from 512 to 2024 and make the 독도 label selectable
  ([review](review/ulleung-dokdo.md)). The user approved the six groups and the release on 2026-12-25.

### Phases 17–20 — Ideas for later releases

Tentative sequence. Revisit after the Phase 16 readiness review.

| Phase | Direction | Possible scope |
| --- | --- | --- |
| 17 | Student learning | Explore guided lessons, quizzes and review activities |
| 18 | Personal navigation | Save favorite views, revisit recent searches and share map settings |
| 19 | Classroom tools | Explore presentation mode and teacher-created timelines |
| 20 | Reliability and performance | Review compatibility, loading, error recovery and performance on lower-end devices |

Use student and teacher feedback before committing to Phases 17–19. Keep data
quality, accessibility and performance checks part of every phase.

## 7. Risks and mitigations

| Risk | Mitigation |
| --- | --- |
| Cliopatria license forbids commercial use | Check in Phase 0. If blocked, launch non-commercial or swap the source |
| East Asia border disputes (Lelang, Goguryeo/Balhae extent, 동해/독도) | Sources required, theory toggle, confidence display, criteria stated on the About page |
| Disagreement even within "Korean view" (academia vs. fringe) | Default to the mainstream textbook view; offer other theories as toggles and say so |
| Claude-built borders look precise but are wrong | Evidence-only pipeline with recorded `anchors`, unsupported segments marked, `reviewed` set only after human approval, unreviewed polygons excluded from production |
| Override workload explodes | MVP limited to Three Kingdoms – early Joseon, 2–3 representative borders per period |
| Large source data makes the app slow | Epoch split + simplification + lazy load; numeric targets in exit criteria |
| Gaps/overlaps where overlay meets base layer | Consider cutting overlay areas out of the base layer (difference) at merge; visual checklist |

## 8. Open decisions

- [x] Finalize the name "혼일" (after the domain/trademark checks in §1-1) (finalized 2026-12-15
  after the §1-1 checks passed)
- [x] Baseline for default theories: Korean public education (decided 2026-12-14, see CLAUDE.md)
- [x] Which contested points besides Lelang get a toggle (decided 2026-12-15: 통일 직후 신라의 북쪽 경계 and 고구려의 남쪽 경계; 천리장성 and 6진 do not change a drawn border)
  Done: 고구려의 남쪽 경계 (479–500), approved 2026-12-15 — see docs/review/overlay-goguryeo-south.md
  Done: 통일 직후 신라의 북쪽 경계 (676–734), approved 2026-12-15 — see docs/review/overlay-silla-north.md; 패강 itself rejected (no drawable alternative line)
- [x] Revenue model: MVP free and non-commercial; revisit after there are users (decided 2026-12-14)
- [x] Overlay authoring: Claude builds from evidence, human reviews (decided 2026-12-14; replaces the geojson.io vs. QGIS question)
- [x] Repo and code license: public repo, MIT for code (decided 2026-12-14)
- [x] Data license for our overlay and event data: CC BY 4.0 (decided 2026-12-14, see `docs/licenses.md`)
- [x] When to extend to late Joseon – modern era (decided 2026-12-15: fix only what misleads
  students now, as Phase 7; new border overrides for 1455 onward wait for user feedback. The
  Cliopatria base already runs 조선 → 대한제국 → 일본 제국 → 대한민국 / 북한 along the
  Yalu–Tumen line, and 독도 is a fixed Korean label in every year)

## References

- Cliopatria paper: https://doi.org/10.1038/s41597-025-04516-9
- Similar services: A History of Nations (https://42-apps.github.io/ahistoryofnations/app/nations.html),
  GeaCron, OldMapsOnline TimeMap
- Northeast Asian History Map project controversy (2015–2017): a state-led historical atlas was
  halted over disputes about theories → the reason theory toggles and source attribution are
  design principles here
