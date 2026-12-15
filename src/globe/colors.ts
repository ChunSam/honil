const palette = [
  "#ed936e",
  "#81c9a5",
  "#c890d9",
  "#e6bc68",
  "#76a7dc",
  "#dc7892",
  "#afd276",
  "#9c91df",
  "#53c1c4",
  "#e795b6",
  "#c4a374",
  "#78badb",
  "#e7a252",
  "#99c680",
  "#d38673",
  "#b4a0ce",
];

export function polityColor(id: string): string {
  // Keep regional neighbors distinct across epochs, including US-held Japan.
  // See docs/review/late-joseon-modern-survey.md for the colliding rows.
  switch (id) {
    case "Q423":
      return "#d38673";
    case "Q17427":
      return "#e7a252";
    case "Q31113":
      return "#e795b6";
    case "Q503585":
      return "#53c1c4";
  }
  // FNV-1a works for both Wikidata IDs and fallback slugs.
  let hash = 2166136261;
  for (let i = 0; i < id.length; i++)
    hash = Math.imul(hash ^ id.charCodeAt(i), 16777619);
  return palette[(hash >>> 0) % palette.length];
}
