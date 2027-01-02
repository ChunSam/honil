import { readFileSync } from "node:fs";
import detours from "../../src/data/coast-detours.json" with { type: "json" };
import {
  setCoastDetours,
  type CoastDetours,
} from "../../src/data/coast-detours.ts";
import built from "../../src/data/island-groups.json" with { type: "json" };
import {
  setIslandGroups,
  type IslandGroups,
} from "../../src/data/island-groups.ts";
import { toPolities } from "../../src/data/loader.ts";
import { activeGroups, type Theory } from "../../src/data/theories.ts";
import { setLeftovers } from "../../src/data/overlay-leftovers.ts";
import { setFragments } from "../../src/data/source-fragments.ts";
import {
  displayVersions,
  mergeDisplayYear,
  runtimeOverlays,
} from "../../src/data/merge.ts";
import { displayBorders } from "../../src/globe/border-display.ts";
import { fitsWholeCoast, isLand, shoreFit } from "../../src/globe/shore-fit.ts";
import { epochs } from "../remaining/fingerprint.ts";

const read = (file: string) =>
  JSON.parse(readFileSync("public/data/" + file, "utf8"));
const atlas = read("base/coast.json");
// Coasts are built with the draft recipes, so approval needs no rebuild.
setFragments(undefined, true);
setLeftovers(undefined, true);
const overlays = runtimeOverlays(
  read("overlay/east-asia.geojson").features,
  false,
);
const coast = (x: number, y: number) => isLand(atlas, x, y);
// Every theory of these years is a state of its own.
export type State = {
  start: number;
  end: number;
  file: string;
  theory?: string;
};
const theories = JSON.parse(
  readFileSync("data-src/theories.json", "utf8"),
) as Theory[];
const choicesIn = (year: number): (string | undefined)[] => {
  const groups = activeGroups(theories, year, overlays);
  if (groups.length > 1) throw Error(`Several theory groups in ${year}`);
  return groups.length ? groups[0].map((t) => t.id) : [undefined];
};
const chosen = (theory?: string) => new Set(theory ? [theory] : []);

// Split each source epoch wherever an overlay, a local rule, an island group
// or a coast detour starts or ends, so that an audit sees every shown state.
export function displayStates(
  from: number,
  to: number,
  groups: { start: number; end: number }[] = [],
) {
  const cuts = new Set(groups.flatMap((g) => [g.start, g.end + 1]));
  const states: State[] = [];
  for (const e of epochs()) {
    let last = "",
      open: State[] = [];
    for (let y = Math.max(e.start, from); y <= Math.min(e.end, to); y++) {
      if (!y) continue;
      const choices = choicesIn(y);
      const key = JSON.stringify(
        choices.map((t) => [t, displayVersions(overlays, y, chosen(t))]),
      );
      if (key !== last || cuts.has(y)) {
        open = choices.map((theory) => ({
          start: y,
          end: y,
          file: e.file,
          ...(theory && { theory }),
        }));
        states.push(...open);
      } else for (const s of open) s.end = y;
      last = key;
    }
  }
  return states;
}

// Draw a state as the preview does, or only up to an earlier step.
export type Step = "before" | "fit" | "islands" | "detours";
export function useStep(step: Step) {
  const islands = step === "islands" || step === "detours";
  setIslandGroups(islands ? (built as IslandGroups) : undefined, true);
  setCoastDetours(
    step === "detours" ? (detours as unknown as CoastDetours) : undefined,
  );
}
export const merged = (state: State) =>
  mergeDisplayYear(
    toPolities(read("base/" + state.file)),
    overlays,
    state.start,
    chosen(state.theory),
  );
export function draw(
  state: State,
  step: Step,
  held = true,
  rows = displayBorders((useStep(step), merged(state))),
) {
  useStep(step);
  return shoreFit(
    rows,
    coast,
    step !== "before" && fitsWholeCoast(state.start),
    "current",
    // The old display had no held islands.
    held && step !== "before" ? state.start : undefined,
  );
}
