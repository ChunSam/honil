# B09 West Asia 1–499 CE

[Input](west-ce-islands.sha256) · [Frame report](1-west-asia-views.json) · [Projected changes](west-ce-pixels.json) · [Small JPEG differences](west-ce-low.json) · [PNG replay](west-ce-loss.json)

Run regional-views.ts --batch=1,4, atlas-server.ts --build-only and regional-atlas.ts --batch=1,4. Start on 4249. The browser resumed in fresh tabs after 16,369, 32,738, 49,112 and 65,481 captures. Run regional-verify.ts --batch=1,4 and west-ce-pixels.ts. The baseline removes only the seven main-island marks in each state. Every state has a distinct old and new pair. Frame files are matched to the full plan by name and hash. Local evidence is in coverage/boundaries/1-west-asia/screens.

82 states span 499 years with 520 year and theory entries, 1,026 polity views, 4,086 components and 928,562 boundary samples. All 35,639 cameras have both captures for 71,278 files. Nineteen fixed contacts with three longitudes give 4,674 checks. In all 1,722 main-island contact pairs the image changed. There was no change above 40 RGB levels in the 246 Aksum contacts. The 31,604 strip flags are image diagnostics. The 20,208 exposure records and 63,874 precision holds remain unresolved. See the [island dispositions](west-ce-islands.md), [inland evidence](west-ce-frontiers.md) and [coastal evidence](west-ce-coast.md). Keep the six unsupportedShare warnings.

8,828 pairs differ by file hash. 8,821 have pixel changes above 40 levels, including 8,818 interior flags. All such changes are inside the seven projected island boxes with the JPEG guard of ten pixels. Independent geometry checks in B08 bound the actual edits to each island. For the other seven pairs run west-ce-loss.mjs then regional-atlas.ts --batch=1,4 --lossless on 4251, followed by python3 scripts/boundaries/west-ce-loss.py and node scripts/boundaries/west-ce-low.mjs. Format the three JSON reports with Prettier before checking the manifest. Two extra cameras restore the coast detail state. The seven uncompressed difference bounds fit within one pixel of projected boxes. In v126–130 only pixel (383,296) changed on the Lesbos side. In v122 and v137 the changes are on Cyprus near the left edge. JPEG compression enlarged those bounds. Both setup pairs are identical.

## Visual samples

The full comparison is automated. Direct inspection covers samples, including these views.

| Contact              | Before                         | After                          | Disposition                          |
| -------------------- | ------------------------------ | ------------------------------ | ------------------------------------ |
| Crete                | [1](west-ce-106-old-403.jpg)   | [1](west-ce-106-new-403.jpg)   | Main island filled                   |
| Cyprus               | [1](west-ce-106-old-406.jpg)   | [1](west-ce-106-new-406.jpg)   | Main island filled                   |
| Aksum                | [1](west-ce-106-old-424.jpg)   | [1](west-ce-106-new-424.jpg)   | Detached source component remains    |
| Chios and neighbours | [1](west-ce-106-old-427.jpg)   | [1](west-ce-106-new-427.jpg)   | Mainland gaps and islet holds remain |
| Kos                  | [394](west-ce-159-old-402.jpg) | [394](west-ce-159-new-402.jpg) | Narrow channels retained             |
| Ikaria               | [395](west-ce-160-old-331.jpg) | [395](west-ce-160-new-331.jpg) | Source owner changes at 395          |
| Dubai                | [395](west-ce-160-old-355.jpg) | [395](west-ce-160-new-355.jpg) | Modern coast mismatch remains        |
