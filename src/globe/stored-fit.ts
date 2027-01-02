import type { PolityFeature } from "../data/loader";
import { fittedState, refuseFitted } from "../data/fitted-store.ts";
import {
  applyFit,
  pointsOf,
  readLine,
  signature,
  type StoredLine,
} from "../data/fitted.ts";
import { displayKeys } from "./border-display.ts";
import { setFittedLines, type BorderPath } from "./borders.ts";

// The outlines and lines that scripts/build-fitted.ts made for this year, or
// nothing when they were made from other outlines than the ones on show.
export function storedFit(
  polities: PolityFeature[],
  rounded: PolityFeature[],
  year: number,
) {
  const any = fittedState(year);
  if (!any) return null;
  const found = fittedState(year, signature(polities.map((f) => f.geometry)));
  if (!found || found.state.shapes.length !== polities.length) {
    refuseFitted(any.file, year);
    return null;
  }
  const { state, shores } = found;
  const read = (f: PolityFeature, lines: StoredLine[]): BorderPath[] => {
    const points = pointsOf(f.geometry);
    return lines.map(({ dashed, runs }) => ({
      dashed,
      points: readLine(points, runs, shores),
    }));
  };
  const features = rounded.map((f, i) => {
    const geometry = applyFit(f.geometry, state.shapes[i], shores);
    if (state.lines[i]) setFittedLines(geometry, read(f, state.lines[i]));
    if (geometry === f.geometry) return f;
    const result = { ...f, geometry };
    displayKeys.set(result, geometry.coordinates);
    return result;
  });
  const exteriors = new Map(
    Object.entries(state.exteriors).map(([i, lines]) => [
      Number(i),
      read(rounded[Number(i)], lines),
    ]),
  );
  return { features, exteriors };
}
