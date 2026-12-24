# B08 · West Asia BCE

[Initial audit](pre-west/0-west-asia-islands.json) · [draft](pre-west/crimea-draft.json) · [preview](crimea-cuts.png). Run `node scripts/boundaries/regional-islands.ts --batch=0,4`. Initial result fails on 25 overlaps. [Ledger format](south-islands.md).

353 physical components across 106 states, 37,418 observations. 35,632 empty, 1,290 partial and 496 full but unverified. Preserve all 39 links from suppressed rows to displayed members and both theory checks at 84 and 85. Of 5,347 displayed components the smallest is the 4.20861 km² detached Assyrian part (state 23 output 9 part 1). Production at 36.854731 N 34.509471 E, altitude 0.08, 1280 × 720 viewport after settling. In 800 and 750 BCE (440,359) selects Assyria, (443,359) selects Tabal. At 750 BCE (430,359) is neutral. Keep these for B09.

## Physical evidence

No nearest-country assignment. All 41 touched IDs inherit the [polity and period holds](west-coast.md). Require independently dated control before extending empty land.

- 3959, 5184, 5186, 5187, 5191, 5194, 5195, 5196, 5201, 5203, 5204, 5209, 5296, 5320 fall in the Dubai reclamation area. [NASA comparison](https://science.nasa.gov/earth/artificial-islands-united-arab-emirates/) identifies modern artificial islands. Flag all 189 filled observations for anachronism review. Separate natural shoals from later works before suppressing any modern coast geometry. Current physical background can show modern land in BCE views.
- 2342, 3871, 5540 require a dated [Gulf head reconstruction](west-coast.md) and delta channels. 3870 and 2916 need local evidence around [Qeshm](https://www.iranicaonline.org/articles/qeshm-island/). 527, 1313, 1315, 2599, 3548, 3987 and 3992 require a distinction between trade and administration on individual shores around Bahrain and Abu Dhabi.
- 43, 884, 892, 893, 907, 3694, 3697, 3911, 5783, 5785, 5865 and 5900 require separate Aegean settlement and dependency histories. [Later administrative status](https://www.cambridge.org/core/books/cyprus-crete-and-the-aegean-islands-in-antiquity/from-independence-to-dependence-the-administrative-status-of-the-aegean-islands-from-129-bc-to-294-ad/4A254CEB2266C96063586CAAFF55749F) cannot be extended through earlier phases or between neighbouring islands.
- 3912 Cyprus. Separate [classical kingdoms](https://www.metmuseum.org/de/essays/classical-cyprus-ca-480-ca-310-b-c) from [later unified rule](https://www.metmuseum.org/pt/essays/hellenistic-and-roman-cyprus). Neither establishes all local shore limits. Retain the row 457 chronology question.
- 1441 and 4883 on the Red Sea require port dependencies beyond evidence for shipping or contact, particularly given the uncertain BCE Axum attribution.

## Remote overlap

The same Crimean overlap occurs in 25 states, 350–224 BCE. Row 406 against Greek cities or colonies. Raw intersection 51.652857 km². Decoded intersection 51.652816 km² includes a second 331 m² sliver east of the main overlap. [Kerkinitis and its hinterland](https://antikmuseet.au.dk/fileadmin/www.antikmuseet.au.dk/Pontosfiler/BSS_4/BSS4_08_Kutajsov.pdf#page=7) and the [settlement chronology](https://www.encyclopediaofukraine.com/display.asp?linkpath=pages%5CK%5CE%5CKerkinitis.htm) support a Greek presence but cannot locate the exact inland limit. The approved correction retains the smaller Greek component perimeter. No historical credit. Carry to Europe along with the earlier Azov and Crimea questions. Prior CE warnings remain.

## Production recheck

After explicit user approval of all three previewed rules only the three reviewed flags changed. Run `node scripts/boundaries/crimea-check.ts` without the preview option. Both endpoints of all 25 states retain the pair union and every other geometry. [Results](0-west-asia-islands.json) now show zero positive intersections among 7,200 pairs. Row 406 is the source for the remote neighbour, outside this queue's local component list. Check its edited perimeter in Europe as well. B06 measurements rerun for 40–64 and combined by exact signature with the other observations match the [earlier report](pre-west/pre-crimea.json) byte for byte. B07 rerun unchanged. Southeast, South and Central/North Asia island reports and scoped B06 signatures also match. In the earlier B06 manifest use pre-west/approved-west.json for the cuts, pre-west/restore-south-check.patch for the check and the prior licence text before the Crimean addendum.

At maximum zoom 45.165 N 33.55 E, in the production build, 350, 271 and 225 BCE select Greek cities, colonies and cities at centre and Scythians 12 pixels north. Both panels describe the display choice. The note disappears in 223 BCE. Rotation and zoom at 225 BCE retain the earlier neutral triangle and coastal gaps for the European review. Carry similar colours at 271 BCE to B11.
