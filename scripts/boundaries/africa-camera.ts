import eastern from "../../data-src/eastern-islands.json" with { type: "json" };
import malta from "../../data-src/malta-islands.json" with { type: "json" };
import gozo from "../../data-src/gozo-islands.json" with { type: "json" };
export const locations: Record<number, number[]> = {
  3911: [35.39, 23.76],
  3912: [35.158, 32.59],
  880: [35.946, 14.338],
  3281: [36.045, 14.25],
};
export function africaContacts(year: number) {
  return [...eastern.rules, ...malta.rules, ...gozo.rules].filter(
    (r) => r.reviewed && r.start <= year && r.end >= year,
  );
}
