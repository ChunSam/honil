import type { PolityFeature } from "../data/loader";
import { displayName, type Names } from "../data/names";

export type Country = {
  label: string;
  detail: string;
  feature: PolityFeature;
};

// Every drawn row gets an entry, so the list reaches whatever a click can.
export function listCountries(
  features: PolityFeature[],
  names: Names,
): Country[] {
  const countries = features.map((feature) => {
    const { id, name, originalName, relabel, group } = feature.properties;
    const label = relabel ? name : displayName(id, name, names);
    const source = originalName ?? name;
    const detail = [group && "묶음", source !== label && source]
      .filter(Boolean)
      .join(" · ");
    return { label, detail, feature };
  });

  // Separate fragments of one polity can share both the name and the source name.
  const totals = new Map<string, number>();
  const key = (c: Country) => JSON.stringify([c.label, c.detail]);
  for (const c of countries) totals.set(key(c), (totals.get(key(c)) ?? 0) + 1);
  const seen = new Map<string, number>();
  return countries
    .map((country) => {
      const k = key(country);
      if (totals.get(k) === 1) return country;
      const index = (seen.get(k) ?? 0) + 1;
      seen.set(k, index);
      const detail = [country.detail, `영역 ${index}`]
        .filter(Boolean)
        .join(" · ");
      return { ...country, detail };
    })
    .sort(
      (a, b) =>
        a.label.localeCompare(b.label, "ko") ||
        a.detail.localeCompare(b.detail, "ko", { numeric: true }),
    );
}

export function filterCountries(countries: Country[], query: string) {
  // macOS can supply decomposed Hangul.
  const text = query.normalize("NFC").trim().toLowerCase();
  return countries.filter(({ label, detail }) =>
    `${label} ${detail}`.toLowerCase().includes(text),
  );
}
