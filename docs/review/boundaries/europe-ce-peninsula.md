# B06 Europe 1–500, central and southern Italy preview

After the twelve approved island changes, restrict the [earlier diagnostic](europe-ce-mainland.md) to gaps containing a shoreline vertex. Reject whole gaps reaching 44° N or intersecting any other polygon in area, including another part of the same owner. The mask is the single clipped mainland component of [Natural Earth](https://raw.githubusercontent.com/nvkelso/natural-earth-vector/ca96624a56bd078437bca8184e78163e5039ad19/geojson/ne_10m_land.geojson). Leave the northern seam, adjacent islands and competing geometries alone.

The [Cambridge map](https://assets.cambridge.org/97811071/42459/frontmatter/9781107142459_frontmatter.pdf#page=19), [Treccani on Italy](https://www.treccani.it/enciclopedia/l-europa-tardoantica-e-medievale-i-territori-entro-i-confini-dell-impero-l-italia_%28Il-Mondo-dell%27Archeologia%29/) and [Cambridge on the transition](https://www.cambridge.org/core/books/abs/italy/early-middle-ages/8BA25D80CB38A57BB38CE92A4DA0C801) support broad context. Dates and owners follow the pinned Cliopatria rows. Both drafts have confidence 1. Modern shoreline fitting cannot establish annual control, wartime occupation or ancient coast position.

- empire-italy-ce, Q2277, 1–394. 49 rows in 54 states. Added display area 9,085.10–9,635.14 km² per state.
- western-italy-ce, Q42834, 395–475. 18 rows in 21 states. Added display area 8,001.01–9,205.26 km² per state.

[Comparison](europe-ce-peninsula.png) shows 1, 395, 407 and 455 from top to bottom. Left highlights additions in yellow. Right shows the proposed result. Grey includes excluded territory, with other owners hidden. [Full state measurements](europe-ce-peninsula.csv) from `node scripts/boundaries/peninsula-check.mjs --preview`. Browser spot checks covered Messina, Rome and Apulia including rotation at Rome. Full browser coverage remains pending B09.
