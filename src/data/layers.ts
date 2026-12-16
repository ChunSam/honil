export type Mode = "auto" | "on" | "off";
export const defaults = {
  rivers: "auto",
  capitals: "auto",
  cities: "off",
  seas: "on",
  names: "past",
} as const;
export type Layers = {
  rivers: Mode;
  capitals: Mode;
  cities: "on" | "off";
  seas: "on" | "off";
  names: "past" | "modern";
};
export function readLayers(read: () => string | null): Layers {
  const settings: Layers = { ...defaults };
  try {
    const raw = JSON.parse(read() ?? "{}");
    for (const key of ["cities", "seas", "rivers", "capitals"] as const) {
      if (raw[key] === "on" || raw[key] === "off") settings[key] = raw[key];
    }
    if (raw.names === "modern") settings.names = "modern";
  } catch {
    /* Private browsing or corrupt preferences. */
  }
  return settings;
}
export function visible(mode: Mode, automatic: boolean) {
  return mode === "on" || (mode === "auto" && automatic);
}
