import profiles from "../../data-src/profiles.json";
import { formatYear } from "../timeline/year";

type Profile = (typeof profiles)[number];
const byId = new Map(profiles.map((profile) => [profile.id, profile]));

export function profileFor(id: string) {
  // The map uses a separate entity for Unified Silla.
  return byId.get(id === "Q715257" ? "Q28456" : id);
}

export function profileDates(profile: Profile) {
  const origin = profile.from < 0 ? "(건국 전승)" : "";
  const end = profile.id === "Q28179" ? "(대한제국 선포)" : "";
  return (
    formatYear(profile.from) + origin + " ~ " + formatYear(profile.to) + end
  );
}
