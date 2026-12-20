import type { PolityFeature } from "../../src/data/loader";
// Clone only the southern mask keys. Retain concurrent corrections elsewhere.
export function beforeSouth(rows: PolityFeature[]) {
  return rows.map((f) => {
    const row = f.properties.row ?? -1;
    if (![509, 599, 518, 520, 663].includes(row)) return f;
    // Maurya also supplies collinear vertices to the adjacent outlines.
    return {
      ...f,
      properties: {
        ...f.properties,
        row: row === 509 || row === 599 ? -1 : row,
      },
    };
  });
}
