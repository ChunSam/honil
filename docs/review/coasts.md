# Coasts and borders of every country · Task 9-12

The user asked on 2027-01-01 to check every country again, because borders still did not match the coast or were unclear. This review covers every display state from 3000 BC to 2024 (553 with the theory choices), not a sample.

## Cause

- **Before 1500 no country was fitted to the coast.** The general coast fit covered 1500–2024 only. Earlier outlines kept the coarse shore of the source, so up to about 1,300 places in one state had a blank strip by the sea.
- **Between countries** outlines stopped short of the shore or ran side by side with a blank slit between them, in every period. Rule 3 of the [boundary rebuild](boundary-rebuild.md) had left these blank for lack of evidence.

## What changed

1. The coast fit, detours and patches now cover all years, and the shores of inland seas such as the Caspian.
2. Blank ground under 12 km wide that two or more countries touch is divided: each point goes to the nearest outline. From 1946 on the present Natural Earth border divides it where it runs between the same two countries.
3. Blank ground under 20 km wide between one country and the sea goes to that country.

Steps 2 and 3 change the user's rule of 2026-12-21. The lines that they add are not evidence of a border, and the [about page](../../about.html) says so. `scripts/build-border-strips.ts` makes them as separate patches, so they can be removed again. Islands that are at least half blank and all [held islands](boundaries/held-islands.md) are never extended.

![Before and after](coasts/before-after.png)

Left: ground left blank. Right: divided.

![Strips left blank and divided](coasts/strips.png)

## Measurements

`scripts/boundaries/period-gaps.ts` counts blank ground at least 1.8 km wide and under 40 km wide, lowest and highest in any one state. Ground that touches one country includes the coast strips.

| Period    | States | One country, before | One country, now | Several, before | Several, now |
| --------- | -----: | ------------------: | ---------------: | --------------: | -----------: |
| 3000–1 BC |    106 |               8–569 |             0–11 |            0–49 |          0–5 |
| 1–499     |     82 |             525–680 |             7–11 |            3–19 |          0–4 |
| 500–899   |     91 |            891–1113 |             8–13 |           10–71 |          0–7 |
| 900–1299  |     54 |            926–1181 |             7–15 |           39–69 |          1–6 |
| 1300–1499 |     33 |           1131–1284 |             8–14 |           60–97 |          4–8 |
| 1500–1799 |     77 |               16–43 |            11–24 |           50–81 |          1–9 |
| 1800–1913 |     57 |               24–33 |             8–17 |           44–71 |          2–6 |
| 1914–1945 |     25 |               21–47 |            10–20 |          65–123 |          3–8 |
| 1946–2024 |     28 |               39–49 |            18–25 |          62–101 |          3–8 |

- **Lost ground:** no state stops painting land that it painted before the fit.
- **Overlaps:** `scripts/boundaries/period-overlaps.ts` finds the same overlaps before and after from 1500 on, all drawn by the source and already [recorded](boundaries/r4/report.md). Before 1500 there is none.
- **Divided strips:** 584 in 3000–1 BC, 139 in 1–499, 646 in 500–899, 844 in 900–1299, 685 in 1300–1499, 761 in 1500–1799, 734 in 1800–1913, 678 in 1914–1945, 486 in 1946–2024.

## Opened in a browser

About 60 views: Korea in 13 years, including one other theory for Nangnang, Goguryeo and Silla, and the Mediterranean, the Aegean, the Baltic, the Channel, the Caspian, the Black Sea, India, China, South-East Asia, Africa and the Americas in chosen years from 3000 BC to 2024. About 40 were compared with the old map. No wrongly painted land was seen. All other states were checked by measurement only, not by eye.

## What stays

- **Wider blanks.** Ground over 12 km wide between countries, over 20 km wide by the sea, and land that the source leaves open. Examples: north of Crimea (2014–2024), the north-east of Estonia (1992–1995), the shore of Livonia (1400). They need evidence for each place.
- **Islands from 1914 on.** About 550 islands (27,800 km²) that the source leaves out are grey, such as the Cyclades, Dalmatia and the Aleutians. The approved island groups end in 1913. Task 9-13 adds groups for them ([record](islands-1914.md)).
- **Straight and overlapping borders of the source** stay as drawn, such as France and Bourbon in 1540–1563.
- **Short occupations.** Where the source draws an occupied strip on one side of a strait, a sliver on the other side can take the occupier's colour, such as 23–34 km² on the Dilek peninsula in 1942–44.

## Cost

- `scripts/build-fitted.ts` takes 8 minutes instead of 70 seconds. It stores 552 states in 4.9 MB compressed.
- The first load before 1500 transfers 500–670 KB more (1450: 2.5 to 3.1 MB). From 1500 on it transfers 220–260 KB less, because the shared shores are split into six eras.
