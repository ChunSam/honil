import { yearFromEra, type Era } from "./year";
export function playRange(
  a: Era,
  x: string,
  b: Era,
  y: string,
): [number, number] | undefined {
  const from = yearFromEra(x, a),
    to = yearFromEra(y, b);
  if (from && to && from <= to) return [from, to];
}
