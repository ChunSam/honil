import type { Epoch } from "./epochs";
import type { FittedState, Shore, StoredFile } from "./fitted.ts";
import { FIRST_FIT_YEAR } from "./fit-periods.ts";

type Stored = { shores: Shore[]; states: FittedState[] };
const stored = new Map<string, Stored>();
const refused = new Set<string>();
const shoreLists = new Map<string, Promise<Shore[]>>();

// Resolves to whether this whole period has stored outlines. Development
// always fits in the browser, to show an edited recipe at once.
export async function loadFitted(
  { file, start }: Epoch & { file: string },
  fetchData: <T>(file: string) => Promise<T>,
) {
  if (import.meta.env.DEV || start < FIRST_FIT_YEAR || refused.has(file))
    return false;
  try {
    const { shores: name, states } = await fetchData<StoredFile>(
      `fitted/${file.replace("topojson", "json")}`,
    );
    // The name follows the content, so a cached file never meets a newer one.
    let loading = shoreLists.get(name);
    if (!loading) {
      loading = fetchData<Shore[]>("fitted/" + name);
      shoreLists.set(name, loading);
      loading.catch(() => shoreLists.delete(name));
    }
    stored.set(file, { shores: await loading, states });
    return true;
  } catch (error) {
    console.warn("Fitting outlines in the browser", error);
    return false;
  }
}
export const dropFitted = (file: string) => stored.delete(file);

export function fittedState(year: number) {
  for (const [file, { shores, states }] of stored)
    for (const state of states)
      if (year >= state.from && year <= state.to)
        return { file, state, shores };
}
export const fittedVersions = (year: number) => {
  const found = fittedState(year);
  return found ? [`fitted:${found.state.from}`] : [];
};

// The first map is drawn without overlays, so a difference counts only from
// here on. Returns whether one was seen before.
let onRefuse: ((year: number) => void) | undefined;
let missed = false;
export function watchFitted(listener: (year: number) => void) {
  onRefuse = listener;
  return missed;
}
export function refuseFitted(file: string, year: number) {
  if (!onRefuse) {
    missed = true;
    return;
  }
  console.warn("Stored outlines do not match", file);
  refused.add(file);
  stored.delete(file);
  onRefuse(year);
}
