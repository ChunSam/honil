# Shared border vertices

> This records the earlier targeted restoration. [Full contours](full-borders.md) now replace per-row vertex insertion.

The 538 view west of the Nakdong exposed two independent problems. Separate simplification dropped different corners along the same border. The resulting intersections measured 128.83 km² for Baekje and Silla and 19.97 km² for Kaya and Silla on the equal-area audit grid. Even after restoring the source geometry, the sampled Delaunay mesh bridged a concave corner at maximum zoom.

## Reproduction and scope

- Run `npm run build:data`. Each entry in `data-src/border-vertices.json` identifies a zero-based source row, flattened ring and two retained vertex indices in [Cliopatria v0.2.2](https://github.com/Seshat-Global-History-Databank/cliopatria/commit/04b4e06bb4cce4f4834a057efbd23d4453619256). Follow the ring forward, wrapping at the closing vertex. The build restores the interior points on the existing quantization grid before grouping. The 112 entries cover 82 rows. No overlay recipe changes.
- The same restoration covers Korean borders from the confederacies through the modern peninsula and six other junctions involving Eastern Zhou and Zhao, Pontus and Galatia, Utpala and Ghaznavid, Serbia and Hungary, Poland and Germany, and Poland and Belarus. The worldwide overlap report retains other conflicts. Two Eastern Zhou and Zhao entries have dropped out of the CSV since the original review.
- Run `node scripts/remaining/check-junctions.ts`. All 535 intervals and theory variants, including production overlays, passed at a tolerance of 1 m² per pair inside 125–130° E and 33–38.5° N. The audit checks intersections, not gaps or historical accuracy.
- Run `npm test -- tests/shared-borders.test.ts`. The mesh test compares exposed triangle edges against the contour at the junction. The renderer adds collinear samples along edges adjacent to tight corners. Original polygon coordinates remain available for data operations.
- Inspect at 35.937840° N, 128.045613° E, altitude 0.08 in [347](shared-borders/347.png), [395](shared-borders/395.png), [538](shared-borders/538.png) and [555](shared-borders/555.png).

Boundary data by Ed Chalstrey and James Bennett, Cliopatria, CC BY 4.0. Honil simplified, restored selected vertices, merged and projected the data. See [credits and licenses](../licenses.md) for the underlying geography and other layers.
