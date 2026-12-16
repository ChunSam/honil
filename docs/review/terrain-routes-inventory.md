# Phase 12 pilot inventory

Reviewed 2026-12-16 against be08267. No new overlay, historical channel, political boundary or event is required.

## Evidence and rights

- [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) via [Skadi](https://github.com/tilezen/joerd), HGT N36–37 E127–128, 127–129°E and 36–38°N. Four 3601² big-endian signed metre grids, one arcsecond, void −32768. Modern composite with varying observation dates, accessed 2026-12-16. [Source terms](https://github.com/tilezen/joerd/blob/master/docs/attribution.md) for this Korean extract cover public USGS SRTM/GMTED and NOAA ETOPO1. Credit Mapzen, USGS and NOAA in redistributed derived relief. No rights conclusion for other regional inputs. Pin compressed hashes before conversion. See [sample](https://s3.amazonaws.com/elevation-tiles-prod/skadi/N36/N36E128.hgt.gz).
- [AKS park entry](https://encykorea.aks.ac.kr/Article/E0019398) identifies Sobaek range, Juhul and the Mungyeong pass, its economic function and watersheds. Use a representative range label at the local mountain group only. [KMA mountain table](https://apihub.kma.go.kr/getAttachFile.do?fileName=%28250305%29%EC%82%B0%EC%95%85%EC%98%88%EB%B3%B4+API+%EC%84%9C%EB%B9%84%EC%8A%A4+%ED%99%9C%EC%9A%A9%EA%B0%80%EC%9D%B4%EB%93%9C_f.pdf) gives modern Juhul coordinates to four decimals. Verify pass and city anchors separately. No inferred ridge line.
- [Yeongnam station gazetteer](https://encykorea.aks.ac.kr/Article/E0037266) lists Chungju, Joryeong and Mungyeong on the late Joseon road. Limit the illustration to the compilation window (Nov 1894–Jan 1895, annual bins). These dates index documentary context, not start/end dates for traffic or a specific journey. No exact track or direction. Show ordered stops and explain the broad corridor.
- After land review only, [National Museum of Korea](https://www.museum.go.kr/MUSEUM/contents/M0701040000.do?arcId=17261&catCustomType=post&catId=93&schM=view) identifies the 1323 voyage from Qingyuan (Ningbo) toward Hakata. Intended destination only. Exclude arrival, sea track and wreck position. Verify port-area anchors before use.
- These Korean references are for facts and citations only. No redistribution of their prose, maps, images or datasets. No assumed open license. Use original Korean descriptions and cite point evidence. Modern anchors are approximate, not historical gates, wharves or surveyed roads.

## Baseline and costs

Reuse Phase 11 settings, collision handling, location picker and detail dialog. Six existing city IDs and ten river IDs lack the pilot stops. The globe uses opaque country and land materials, custom coast meshes and constant-height paths. No DEM shader, route periods or stop navigation exists. Displacement would require changing picking and all surface heights together.

Current coast overview about 3.1 MiB, optional geography about 256 KiB uncompressed. Production Chrome SwiftShader, 1894 at 36.85,128.06,0.08. Single fresh contexts at 390×844 and 1024×768 took 1916 and 1273 ms to first sample after ready and network idle (includes idle wait), 95 and 44 ms mean over 11 idle intervals. Emulation only. See [earlier measurements](geography.md#timing). No physical GPU benchmark.

Four downloads verified individually, 54.9 MB compressed total, 103.7 MB decoded. Budget under 30 seconds local conversion excluding network, 512² single-channel shading at 256 KiB before compression, 256 KiB GPU without mipmaps. Target under 20 KiB additional textual records. Compare identical cameras before adopting relief.

| Pilot         | Supported                        | Limit                        |
| ------------- | -------------------------------- | ---------------------------- |
| Skadi         | Modern elevation                 | No historical reconstruction |
| Joryeong      | Named pass, peak and range       | No surveyed ridge            |
| Yeongnam road | Ordered stops in late Joseon     | Gazetteer sample only        |
| Sinan vessel  | 1323 departure and intended port | No arrival or path           |
