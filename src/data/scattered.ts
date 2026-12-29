import type { PolityFeature } from "./loader";

// Countries that the source draws as three or more scattered pieces in central
// Europe between 1260 and 1870. The pieces were real, their shapes are rough.
const countries: [id: string, from: number, to: number][] = [
  ["Q12548", 1260, 1806], // Holy Roman Empire
  ["Q65968", 1305, 1515], // House of Habsburg
  ["Q699964", 1459, 1555], // Habsburg Monarchy
  ["Q153136", 1556, 1805], // Habsburg Monarchy
  ["Q155019", 1431, 1768], // Lorraine
  ["Q157367", 1619, 1701], // Brandenburg-Prussia
  ["Q27306", 1702, 1806], // Prussia
  ["Q706018", 1741, 1802], // Hanover
  ["Q164079", 1803, 1865],
  ["Q47261", 1780, 1805], // Bavaria
  ["Q156199", 1803, 1805], // Saxony
  ["Q153015", 1806, 1813],
  ["Q100594799", 1803, 1805], // Hesse
  ["Q529605", 1820, 1865],
  ["Q20135", 1806, 1865],
  ["Q646390", 1803, 1805], // Salzburg
  ["Q186320", 1806, 1810], // Baden
  ["Q249428", 1806, 1810], // Berg
  ["Q158151", 1814, 1870], // Thuringian states
  ["Q695316", 1820, 1870],
  ["Q155570", 1828, 1870],
  ["Q151624", 1820, 1867], // German Confederation
  ["Q150981", 1868, 1870], // North German Confederation
];
export function scatteredNote({
  id,
  from,
  to,
  source,
}: PolityFeature["properties"]) {
  return source === "cliopatria" &&
    countries.some(([c, a, b]) => c === id && from <= b && to >= a)
    ? "이 무렵 독일과 그 둘레에는 작은 영토가 여기저기 흩어져 있었습니다. 떨어진 조각은 오류가 아니지만, 원자료가 약 7km 칸으로 그려서 모양과 크기는 대략적입니다."
    : undefined;
}
