export type Names = Readonly<Record<string, string>>;

export function displayName(id: string, fallback: string, names: Names) {
  return Object.hasOwn(names, id) ? names[id] : fallback;
}
