# Phase 9 proposal | Usability review, 2026-12-16

Goal: can a student reach a specific year, compare two borders and read related evidence while keeping the map in view?

## Method and results

Live [GitHub Pages](https://chunsam.github.io/honil/), fresh headless Chrome sessions with SwiftShader, desktop 1280×800 and touch emulation 390×844. This is an expert walkthrough. No student interviews, physical devices, Safari, screen reader or load benchmarks.

1. Open the homepage. Check the current year and available actions. Both start at 476. The event list starts expanded on desktop and collapsed on mobile.
2. Press + once. Both show 477. Inspect the controls for jumping to 676. No direct year field. The rest of the test uses a [prepared view](https://chunsam.github.io/honil/?year=676&camera=37,127,0.4), so it does not measure time to find 676.
3. Open the theory section on mobile. Switch from the textbook account to 예성강~안변. Both URLs record `theory=silla-north-yeseong`. Select Silla on desktop. The detail panel shows the alternate account.
4. Compare the mobile map before and after switching, then open 사건.

| First visit          | Textbook                      | Alternative                        | Events                   |
| -------------------- | ----------------------------- | ---------------------------------- | ------------------------ |
| ![476](390start.jpg) | ![676 default](390theory.jpg) | ![676 alternate](390alternate.jpg) | ![Events](390events.jpg) |

![Desktop entry](1280start.jpg)
![Desktop before switching](1280theory.jpg)
![Desktop Silla selection after switching](1280panel.jpg)

## Proposed work, one PR each

### 9-1 High | Keep the disputed border visible (steps 3–4)

In the mobile pair above the theory sheet begins at y≈389, covering the central peninsula. The radio and explanation change, but the boundary visible on desktop is behind the sheet. Events open successfully and collapse the theory sheet, leaving another panel over Korea.

Offer a compact comparison mode with both choices and a disclosure for explanation and sources. Keep the map stationary between choices. Preserve the full reading mode and focus when collapsing.

Pass when the two lines can be compared without dragging or closing the choices at 390×844 and 360×740 in the prepared view. Verify the selected theory survives opening events and returning. Check all three theory groups and desktop layout.

### 9-2 High | Jump to a year (steps 1–2)

5,024 selectable years span a 333 CSS px mobile slider and 642 px desktop slider, roughly 15 and 8 years per pixel respectively. This estimates precision, not measured error. Single-year buttons work. Keyboard shortcuts in src/timeline/slider.ts include Shift+arrows and Page Up/Down, with no visible hint.

Make the year a labelled button opening a numeric field with explicit BCE/CE choice. Retain slider and shortcuts. Reuse year validation and navigation. Show errors inline, announce them and restore focus on close.

Pass when 676, 1946, 1 BCE and both endpoints are reachable without dragging. Reject zero and out-of-range values without changing the map. Verify year, events, theory availability and reload URL agree. Test keyboard-only submission and cancellation.

### 9-3 Medium | Make map selection discoverable (steps 1 and 3)

The mobile entry view has no visible instruction to tap a country. Desktop selection worked with a pointer. Keyboard access to country details remains a risk to test.

Test first with five students or teachers using the existing homepage. Ask each to find Silla’s evidence independently. Record first action, prompts, time and wrong selections. If two or more need help, try a dismissible tap/zoom hint and retest with fresh participants. Provide a keyboard-accessible country picker if Tab and Enter cannot reach equivalent detail. Require visible focus and return to the trigger after closing.

## Release check

Scope changed on 2026-12-28 by the user: only the iPhone and desktop Chrome parts were required, and the iPhone part passed ([results](device-check.md)). Physical Android and the five participants were not tested; feedback from real users after release replaces them. The original check is kept below for later use.

Repeat the four steps on physical iOS Safari and Android Chrome, plus desktop Chrome. Record before/after captures and failures. Ask five fresh participants to reach 676 from home, describe the boundary change and find the 668 event. Proposed target: at least four complete each task unaided. Treat results as formative. Do not change historical recipes for these UI tasks.
