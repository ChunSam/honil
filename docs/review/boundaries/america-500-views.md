# B09 North America and Caribbean, 500–999

[Coverage](2-north-america-caribbean-views.json) · [Country comparisons](america-500-countries.csv) · [B08 holds](america-500-islands.md)

Run regional-views.ts --batch=2,7, atlas-server.ts --build-only, regional-atlas.ts --batch=2,7 --capture, regional-verify.ts --batch=2,7, america-500-report.mjs and america-500-parts.mjs. See coverage/boundaries/2-north-america-caribbean/screens for the state plans, original captures, year and country references. Six tests, typecheck and targeted lint passed.

105 states and 560 year and theory references map to 389 country rows, 438 parts and 10,515 cameras. Reuse identical before and after geometry within each state. No changed pixels claimed. Each state includes 54 contact frames covering the nine islands with paint, two small components, three exposure maxima and additional diagnostic sites at three longitudes. The strip heuristic flagged 10,086 frames. Keep all 3,731 coastal flags, 9,443 precision holds, island and source gaps open.

## Direct checks and clarification of B08

Both small components are distinct polygons touching the larger polygon at exactly one vertex. The earlier term isolated refers to separate polygon records. The point contact exists in all 17 Q844750 and 32 Q2379418 states before and after the display transformation. No claim of open water separating the pieces. Verify the source digitization at B10.

- Veracruz [554](america-500-197-new-89.jpg), [555 west](america-500-198-new-98.jpg), [center](america-500-198-new-99.jpg), [east](america-500-198-new-100.jpg), [704](america-500-229-new-91.jpg), [705](america-500-230-new-84.jpg). The small component at the coast is hard to distinguish at maximum zoom. The neutral notch alone cannot identify a missing state.
- Zapotec [601 west](america-500-204-new-86.jpg), [center](america-500-204-new-87.jpg), [east](america-500-204-new-88.jpg), [602](america-500-205-new-79.jpg). The small square persists through the rotation and disappears with the contraction.
- Belize [849](america-500-260-new-81.jpg), 850 [west](america-500-261-new-67.jpg), [center](america-500-261-new-68.jpg), [east](america-500-261-new-69.jpg). The large step remains visible. Compare Carmen [849](america-500-260-new-48.jpg) to [850](america-500-261-new-35.jpg) and the [western straight boundary](america-500-261-new-83.jpg) of the Pueblo grouping. No new assignment.
