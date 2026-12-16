import type { Layers } from "./layers";
export type Location = {
  id: string;
  ko: string;
  region: string;
  aliases: string[];
  rank: number;
  lat: number;
  lng: number;
  source: string;
};
export type River = Location & {
  estuary?: {
    links: number[][][];
    source: string;
  };
  segments: number[][];
  lines: number[][][];
  simple: number[][][];
};
export type City = Location & { note: string };
export type Geography = { rivers: River[]; cities: City[]; dates: Dates };
export const emptyGeography: Geography = {
  cities: [],
  rivers: [],
  dates: { names: [], roles: [] },
};
export const riverNote =
  "현대 하천을 기준으로 표시하며, 과거 물길과 다를 수 있습니다.";
type Period = {
  from: number;
  to: number;
  place: string;
  source: string;
  note: string;
};
export type Dates = {
  names: (Period & { ko: string })[];
  roles: (Period & { polity: string; role: string })[];
};
export function atYear<T extends { from: number; to: number }>(
  records: T[],
  year: number,
) {
  return records.filter(
    (row) => year !== 0 && row.from <= year && year <= row.to,
  );
}
export function cityLabel(
  city: City,
  dates: Dates,
  year: number,
  mode: Layers["names"],
) {
  const name = atYear(dates.names, year).find((row) => row.place === city.id);
  const roles = atYear(dates.roles, year).filter(
    (row) => row.place === city.id,
  );
  const title = mode === "past" && name ? name.ko : city.ko + " (현대)";
  return { title, name, roles };
}
