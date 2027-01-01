# Honil data licenses

## Cliopatria

Checked on 2026-12-14. The [GitHub HEAD API][head] returned [`04b4e06bb4cce4f4834a057efbd23d4453619256`][commit]. The [raw LICENSE.md][license] explicitly licenses the data under **Creative Commons Attribution 4.0 International (CC BY 4.0)**.

For [Task 0-3][plan], use the [pinned ZIP download][zip]. The [repository tree][tree] places `cliopatria.geojson.zip` at the root. The [archive][zip] contains only `cliopatria.geojson`, also at the root.

### Permissions and conditions

- **Commercial use is allowed.** The [CC BY deed][by] permits sharing and adaptation “for any purpose, even commercially.”
- **Modified data may be redistributed.** The [data license][license] permits “sharing, adaptation, distribution and reproduction”. This covers simplified geometry and epoch exports. The [legal code, §§2(a)(1) and 4][code] also covers reuse of substantial database contents where database rights apply.
- **Credit and changes are required.** The [data license][license] says “give appropriate credit to the original author(s) and the source” and “indicate if changes were made”. Link the license and original dataset. Keep supplied copyright, license and disclaimer notices and prior change indications. Honor attribution removal requests where reasonably practicable. [§3(a)](https://creativecommons.org/licenses/by/4.0/legalcode.en#s3a)
- **No ShareAlike requirement.** Under [§3(a)(4)](https://creativecommons.org/licenses/by/4.0/legalcode.en#s3a4), an adapter’s license “must not prevent recipients of the Adapted Material from complying with this Public License.” Avoid restrictive terms or technical barriers on the source material and do not imply endorsement. [§2(a)(5–6)](https://creativecommons.org/licenses/by/4.0/legalcode.en#s2a5)

### Citation checks

The [README][readme] links the paper and [an earlier Zenodo release](https://zenodo.org/records/13363121). I found no additional license or prescribed credit line in the README, [ZIP or GeoJSON][zip]. The [paper][paper] cites an [earlier dataset](https://www.nature.com/articles/s41597-025-04516-9#ref-CR28). Its [CC BY 4.0 notice](https://www.nature.com/articles/s41597-025-04516-9#rightslink) covers the article, subject to separate third-party credits. It adds no dataset conditions.

The publisher’s [“Cite this article”](https://www.nature.com/articles/s41597-025-04516-9#citeas) text reads

> Bennett, J.S., Mutch, E., Tollefson, A. et al. Cliopatria - A geospatial database of world-wide political entities from 3400BCE to 2024CE. Sci Data 12, 247 (2025). https://doi.org/10.1038/s41597-025-04516-9

The [Zenodo v0.2.2 record][release] also lists CC BY 4.0. Its default citation identifies the repository release as software. Use this citation for the release and the one above for the paper.

> Ed Chalstrey, & James Bennett. (2026). Seshat-Global-History-Databank/cliopatria: Updates to polities, dates, wiki links, and seshatids. (Version v0.2.2) [Computer software]. Zenodo. https://doi.org/10.5281/zenodo.24518977

## Other sources

- [Natural Earth terms](https://www.naturalearthdata.com/about/terms-of-use/) — raster and vector map data are public domain. The neutral land layer uses [1:10m physical land GeoJSON](https://raw.githubusercontent.com/nvkelso/natural-earth-vector/ca96624a56bd078437bca8184e78163e5039ad19/geojson/ne_10m_land.geojson) from commit [`ca96624a56bd078437bca8184e78163e5039ad19`](https://github.com/nvkelso/natural-earth-vector/commit/ca96624a56bd078437bca8184e78163e5039ad19), simplified at a 6 km tolerance for global TopoJSON. The two halves of Saint Martin use the [1:10m countries](https://raw.githubusercontent.com/nvkelso/natural-earth-vector/ca96624a56bd078437bca8184e78163e5039ad19/geojson/ne_10m_admin_0_countries.geojson) of the same commit (`data-src/island-splits.json`). The globe uses a 6 km simplified overview with original vertices in the river outlet regions and loads detailed land and water triangles from the unsimplified source worldwide on zoom. The [1:50m marine polygons](https://raw.githubusercontent.com/nvkelso/natural-earth-vector/ca96624a56bd078437bca8184e78163e5039ad19/geojson/ne_50m_geography_marine_polys.geojson) use the same commit. Mapshaper generates an interior point per selected feature. The North and South Pacific share one Korean name, as do the North and South Atlantic, so each hemisphere has a label. Honil supplies the Korean names and ranks in `data-src/seas-ko.json`.
- [Wikidata licensing](https://www.wikidata.org/wiki/Wikidata:Licensing) — structured data, including item labels and coordinates, are CC0. Korean polity names use Wikidata Korean labels and Korean Wikipedia sitelink titles from the 2026-12-14 snapshot. The [Dokdo coordinates](https://www.wikidata.org/wiki/Q20317#P625) in `data-src/places-ko.json` use P625.
- [historical-basemaps LICENSE](https://github.com/aourednik/historical-basemaps/blob/master/LICENSE) — GNU GPL v3.0. [Honil policy](../CLAUDE.md) applies here — reference only, not bundled.

### Overlay tooling

The public-domain Natural Earth [1:10m river and lake centerlines](https://raw.githubusercontent.com/nvkelso/natural-earth-vector/ca96624a56bd078437bca8184e78163e5039ad19/geojson/ne_10m_rivers_lake_centerlines.geojson) and [1:10m coastline](https://raw.githubusercontent.com/nvkelso/natural-earth-vector/ca96624a56bd078437bca8184e78163e5039ad19/geojson/ne_10m_coastline.geojson) use the same pin as land. Each download has a separate SHA-256 pin and source record. Honil projects anchors onto these lines and extracts oriented sections. Place coordinates use Wikidata P625 (CC0). The dated response cache is `data-raw/wikidata/places.json`.

Review SVGs also filter and project the Cliopatria boundaries for comparison. Each SVG carries the credit, license and change notice below.

## Implications for Honil

The [free, non-commercial MVP][plan] and future commercial use are both permitted under [Cliopatria’s license][license] and the [CC BY terms][by], provided the conditions above are met. Check any new overlay or event sources separately. Keep these credits with standalone exports as well as on the [Task 6-3 About page][plan].

The About page (`about.html`) carries this exact linked text about the changes to [v0.2.2][release]. Update both if the inputs or processing change. `tests/licenses.test.ts` compares them.

> 세계 역사 경계 자료는 Ed Chalstrey와 James Bennett의 [Cliopatria v0.2.2][commit]([Seshat Global History Databank][readme], [CC BY 4.0][by])를 사용했습니다. 혼일은 원본 경계의 굴곡을 유지하고 시기별로 나누어 TopoJSON으로 변환했습니다. [자료 인용 정보][release] · [연구 논문][paper] 혼일은 구성국과 상위 집단의 영역이 겹치는 곳에서 구성국을 먼저 표시하고, 상위 집단은 남은 영역과 설명 패널에 표시하도록 경계를 가공했습니다. 혼일이 따로 그린 영역과 겹치는 부분은 기본 지도에서 잘라 내고 표시했습니다. 화면에서는 두 나라가 공유하는 일부 짧은 경계의 모서리를 둥글게 표시합니다. 이 곡선은 실제 국경을 더 정밀하게 복원한 것이 아닙니다. 원본에서 직선으로 표현된 경계나 서로 겹치는 영토는 확대해도 남을 수 있습니다. 해안선과 역사 경계는 서로 다른 자료여서 세밀한 정도가 다릅니다. 모든 시기에서 나라의 해안 경계를 Natural Earth의 현대 해안선에 맞춰 다시 그렸습니다. 이때 원본에서 비어 있던 섬 일부를 가까운 나라나 근거를 확인한 나라의 색으로 칠했습니다. 소속이 분명하지 않은 일부 섬은 비워 두었습니다. 나라 사이 국경이 해안 앞에서 끊기거나 폭 12km 미만의 빈 땅이 남은 곳은 가장 가까운 나라에 나누어 국경을 이었고, 1946년부터는 오늘날의 국경선을 따랐습니다. 한 나라와 바다 사이에 남은 폭 20km 미만의 빈 땅은 그 나라의 색으로 칠했습니다. 이렇게 이은 선은 실제 국경을 확인한 것이 아닙니다. 원본의 명백한 오류도 고쳤습니다. 1895~1897년에 서로 뒤바뀐 이란과 네덜란드령 동인도의 이름을 바로잡고, 1741~1743년 독일과 1744~1756년 인도 북부에서 경계 밖으로 튀어나온 선을 지웠습니다. 1936~1944년에는 독일 땅이 아니었는데 독일로 표시된 작은 조각을 맞닿은 이웃 나라의 땅으로 바꾸거나 비워 두었습니다. 린다우, 칭다오, 홍콩, 파나마 운하 지대처럼 돌려준 뒤에도 옛 주인의 땅으로 남아 있던 곳과, 관계없는 나라로 표시된 작은 조각도 고쳤습니다. 프랑스령 인도의 이름을 바로잡고, 원본에 1814년까지만 있던 리히텐슈타인을 2024년까지 이어서 표시했습니다. 국경에 색 없이 남은 작은 칸과 1946~1948년 그리스 북쪽, 1956~1960년 예멘 국경, 1853~1855년 샤마일리야 해안의 빈칸은 앞뒤 시기의 그림이나 맞닿은 경계를 보고 이웃 나라의 색으로 채웠습니다. 조약이나 기록으로 국경을 알 수 있는 칸은 그 국경에 맞는 나라의 색으로 채웠습니다. 채운 칸의 정확한 국경은 아닙니다. 톈진의 조계, 지브롤터, 마카오, 인도와 황금 해안의 유럽 거점처럼 원본이 실제보다 훨씬 크게 그린 작은 구역은 땅 대신 위치 표시로 바꾸었습니다. 생마르탱섬은 섬 모양과 오늘날의 경계선에 맞춰 프랑스와 네덜란드 쪽으로 다시 나누었습니다. 1917~1929년 중국은 원본에서 비거나 국민당 지역으로 표시된 땅을 1916년의 영역을 바탕으로 하나의 중화민국으로 표시했고, 1920~1923년에 일본 땅으로 표시된 푸젠성도 중화민국으로 고쳤습니다. 여러 군벌이 나누어 다스린 경계는 그리지 않았습니다. 고친 이유와 출처는 나라 설명과 위치 표시에 있습니다. 혼일이 그린 고려 영역과 해안 사이에 남은 요나라 조각은 고려에 합쳤습니다. 자료에 포함되지 않은 섬은 회색으로 남을 수 있습니다.
>
> 자연 지형은 [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/)(퍼블릭 도메인), 한국어 명칭과 장소 좌표는 [Wikidata](https://www.wikidata.org/wiki/Wikidata:Licensing)(CC0)를 사용했습니다. 공주의 현대 위치는 [유엔지명전문가그룹(UNGEGN) · NGA](https://ungegn.un.org/dashboard/cities/details?id=2596) 자료를 참고했습니다. 해안선은 모든 연도에 현대 지형을 사용하며, 당시의 해안선과 다를 수 있습니다.

## Honil's own data

**Decided 2026-12-14: [CC BY 4.0][by]** for Honil's own data (the East Asia overlay in `data-src/overlay/`, events in `data-src/events/`, manual name translations, and theory descriptions). It applies only to rights Honil holds; third-party inputs keep their own terms, and the [Cliopatria attribution and change notice][code] stays on any derived material. Credit line for reusers: "혼일 (Honil), CC BY 4.0, https://github.com/ChunSam/honil".

[plan]: ./PLAN.md
[head]: https://api.github.com/repos/Seshat-Global-History-Databank/cliopatria/commits/HEAD
[commit]: https://github.com/Seshat-Global-History-Databank/cliopatria/commit/04b4e06bb4cce4f4834a057efbd23d4453619256
[tree]: https://api.github.com/repos/Seshat-Global-History-Databank/cliopatria/git/trees/04b4e06bb4cce4f4834a057efbd23d4453619256?recursive=1
[license]: https://raw.githubusercontent.com/Seshat-Global-History-Databank/cliopatria/04b4e06bb4cce4f4834a057efbd23d4453619256/LICENSE.md
[readme]: https://raw.githubusercontent.com/Seshat-Global-History-Databank/cliopatria/04b4e06bb4cce4f4834a057efbd23d4453619256/README.md
[zip]: https://raw.githubusercontent.com/Seshat-Global-History-Databank/cliopatria/04b4e06bb4cce4f4834a057efbd23d4453619256/cliopatria.geojson.zip
[release]: https://zenodo.org/records/24518977
[paper]: https://doi.org/10.1038/s41597-025-04516-9
[by]: https://creativecommons.org/licenses/by/4.0/
[code]: https://creativecommons.org/licenses/by/4.0/legalcode.en

### Geography layers

The river display uses the same pinned public-domain Natural Earth centerlines as the overlay pipeline. Honil selects individual features and keeps multipart breaks, adds Korean names and label points, and simplifies regional lines with simplify-js. The display geometry represents modern courses only. Short outlet connections are cartographic approximations and are stored separately from the source tracks.

[Gongju coordinates](https://ungegn.un.org/dashboard/cities/details?id=2596) come from the UNGEGN World Geographical Names database, which credits the NGA GEOnet Names Server. The other modern reference points reuse Wikidata P625 coordinates from the event snapshot. See individual links in `data-src/cities.json`. The [Academy of Korean Studies](https://encykorea.aks.ac.kr/) is cited for names and capital periods in `data-src/geography-dates.json`. Explanatory text is original.

## Terrain and route pilot

- [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) accessed 2026-12-16. [Provider credits](https://github.com/tilezen/joerd/blob/master/docs/attribution.md). Global GMTED2010 and SRTM terrain data courtesy of the U.S. Geological Survey. Global ETOPO1 terrain data U.S. National Oceanic and Atmospheric Administration. The [conversion](../scripts/relief.ts) pins four Korean Skadi HGT tiles and generates one shaded grayscale texture. This attribution applies to this extract only.
- [GeoNames](https://www.geonames.org/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Selected modern points for [Chungju](https://www.geonames.org/1845033), [Ningbo](https://www.geonames.org/1799397/ningbo.html) and [Hakata](https://www.geonames.org/7407401/hakata-ku.html) have Korean labels and interpretation supplied by Honil.
- [Terrain records](../data-src/landforms.json), [route records](../data-src/trade.json) and the [inventory](review/terrain-routes-inventory.md) link the Academy of Korean Studies, Korea Meteorological Administration, National Museum of Korea and a modern Mungyeong office address. Only factual reference points, original summaries and links are included. No historic maps or images are reproduced.

### Southern India display intersections

[Cliopatria source archive](https://github.com/Seshat-Global-History-Databank/cliopatria/blob/04b4e06bb4cce4f4834a057efbd23d4453619256/cliopatria.geojson.zip) rows 509, 515, 518, 520, 599 and 663 use the same attribution and licence as the base map. The [display rules](../data-src/display-cuts.json) retain the Chera outline within overlapping fills only for the approved BCE intervals. Twelve original junctions are restored after quantization. Historical ownership remains uncertain.

The same [Cliopatria archive][commit] and CC BY 4.0 terms cover rows 51, 58, 115, 116, 121, 137, 138 and 149. Display cuts preserve the Hyksos and Neo-Hittite outlines in the three approved intervals only. Quantized Tabal contacts reuse original Assyrian vertices. These adjustments do not establish historical ownership.

The approved [Crimean display rules](../data-src/display-cuts.json) clip [Cliopatria][commit] row 406 against the 25 paired Greek city or colony rows named in those rules from 350 through 224 BCE. The Greek perimeter takes display priority in the overlap. Historical ownership remains uncertain. The same CC BY 4.0 attribution applies.

The [Roman island rules](../data-src/roman-islands.json) use public-domain [Natural Earth 1:10m Land](https://raw.githubusercontent.com/nvkelso/natural-earth-vector/ca96624a56bd078437bca8184e78163e5039ad19/geojson/ne_10m_land.geojson) polygons 3913–3915. The additional [Mallorca and Menorca](https://www.cambridge.org/core/journals/journal-of-roman-archaeology/article/abs/buildings-of-faith-early-christianity-in-the-countryside-of-the-balearic-islands/62F20B34CB7F13D1A09B80AC241FC089) and [Elba](https://refubium.fu-berlin.de/bitstream/handle/fub188/29757/becker_fabian_diss_iron_environment_elba.pdf?isAllowed=y&save=y&sequence=4#page=131) recipes reference polygons 3698, 3699 and 910 respectively. The display merges the pinned main islands with the listed [Cliopatria][commit] components under the base attribution. The [Sicilian provincial chronology](https://www.aegeussociety.org/wp-content/uploads/2021/12/Burgersdijk-et-al-2015-Sicily.pdf#page=92) and [Sardinia and Corsica](https://www.treccani.it/enciclopedia/sardinia-et-corsica_%28Enciclopedia-dell%27-Arte-Antica%29/) are references only. Modern coasts approximate ancient topography.

The [eastern Mediterranean rules](../data-src/eastern-islands.json) use the same public-domain coast polygons 3911 and 3912. [Research references and date limits](review/boundaries/africa-coast.md) concern the political interpretation only. The modified Cliopatria components retain the attribution above.

The [Malta display proposals](../data-src/malta-islands.json) use Natural Earth public-domain land component 880. The linked historical studies inform dates and attribution. The underlying Cliopatria attribution remains unchanged.

The [Gozo rules](../data-src/gozo-islands.json) add Natural Earth public-domain component 3281 separately from Malta. See [Roman attribution and dates](review/boundaries/gozo.md).
