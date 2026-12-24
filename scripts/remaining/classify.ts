// Snapshot-specific review decisions. See docs/review/overlap-remaining.md.
const cases = new Map<string, string>();
const key = (a: string, b: string) => JSON.stringify([a, b].sort());
function register(category: string, name: string, ...others: string[]) {
  for (const other of others) cases.set(key(name, other), category);
}
export function cause(a: string, b: string, common: number) {
  if (common < 1e-6) return "i";
  const result = cases.get(key(a, b));
  if (!result) throw Error("Review required for " + a + " × " + b);
  return result;
}
register(
  "i",
  "Emirate of Kuwait",
  "Third Saudi State",
  "Kingdom of Hejaz and Nejd",
  "Kingdom of Saudi Arabia",
);
register("ii", "British East India Company", "Nawabs of Bengal");
register("ii", "Kingdom of France", "County of Foix");
register("iii", "Republic of China", "Anti-Kuomintang Coalition");
register("iii", "Western Roman Empire", "Burgundian Kingdom", "Hunnic Empire");
register(
  "iii",
  "Taifa of Dénia",
  "Giudicato of Cagliari",
  "Giudicato of Logudoro",
  "Giudicato of Gallura",
  "Giudicato of Arborea",
);
register(
  "iii",
  "French Directory",
  "Holy Roman Empire Minor States",
  "Duchy of Bavaria",
);
register(
  "iv",
  "Holy Roman Empire Minor States",
  "Swiss Confederation",
  "House of Habsburg",
  "Duchy of Bavaria",
  "House of Luxembourg",
  "County of Brabant",
  "Margraviate of Brandenburg",
  "Capetian House of Anjou",
  "Electorate of Trier",
  "Electorate of Hanover",
);
register(
  "iv",
  "Kingdom of France",
  "Principality of Orange",
  "Comtat Venaissin",
  "House of Bourbon",
  "Duchy of Lorraine",
);
register("iv", "Grand Principality of Moscow", "Principality of Tver");
register("iv", "Gorkha Kingdom", "Kathmandu");
register("iv", "British East India Company", "Danish India");
register(
  "iv",
  "Principality of Lippe",
  "Confederation of the Rhine",
  "German Confederation",
);

// Present in the pinned source and newly above threshold at full detail.
// Record these pairs for review without inferring sovereignty or cutting land.
register(
  "v",
  "French India",
  "British East India Company",
  "Mughal Empire",
  "Nawabs of Bengal",
);
register("v", "Nawabs of Bengal", "Danish India");
register(
  "v",
  "Electorate of Hesse",
  "Confederation of the Rhine",
  "German Confederation",
);
register("v", "British Empire", "German Democratic Republic");
