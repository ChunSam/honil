# Separate Goryeo overlay omissions

The [partial coast proposals](../korean-medieval.md) require row 3631, part 0 for Goryeo. The source replacement in goryeo-983 (983–993) and goryeo-996 (996–1009, only 996–999 here) leaves no such part. Checked Geoje in 983 and Ganghwa in 996 in the dev browser. The missing islands are visible as neutral land.

In the [pre-change inventory](2-east-asia.json), views 289, 290 and 292 each report zero filled area with no owner in all four windows. The missing area per view differs materially from the partial coverage case.

| Land index | Island  | Entire unfilled area in km² |
| ---------- | ------- | --------------------------: |
| 3386       | Geoje   |                      394.42 |
| 1065       | Namhae  |                      304.66 |
| 1061       | Jindo   |                      338.39 |
| 1067       | Ganghwa |                      272.34 |

Treat these as separate proposed additions. Test the island supplement path with no replacement of the Goryeo mainland, confirm source links and selection, and inspect both sides of each time boundary. Do not extend into 1000–1009 within this batch. Earlier partial coast approvals do not authorize adding these components.

## Additional evidence for the separate omissions

The National Institute of Korean History's online translation of Goryeosa, geography, volume 57, identifies [Geoje](https://db.history.go.kr/goryeo/itemLevelKrList.do?itemId=kr&levelType=&parentId=kr_057r_0010_0010_0120&types=r) and [Namhae](https://db.history.go.kr/goryeo/itemLevelKrList.do?itemId=&levelType=&parentId=kr_057r_0010_0010_0110&types=r) as islands and records appointments in 1018. This postdates all three views. It supports identifying the places but cannot date control to a particular year. Compare [Jindo](https://db.history.go.kr/goryeo/level.do?levelId=kr_057r_0010_0020_0150_0010&types=r) in volume 57 and [Ganghwa](https://db.history.go.kr/goryeo/level.do?levelId=kr_056r_0010_0030_0060_0010&types=r) in volume 56 with the 940 evidence in [the coast review](../korean-medieval.md). Cite links only. The historical material supplies no shore coordinates.

The same base owner has a partial footprint before 983 and again in 994–995. Both replacement recipes focus on the northwest and explicitly mention omitted islands. The proposal would infer continuity at confidence 1 with modern land shapes. There is no support here for annexing satellite islands, drawing historical coastlines or inferring the reach of local officials.
