export function polityId(p: { Wikidata?: string | null; Name: string }) {
  return (
    p.Wikidata ||
    p.Name.toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, "-")
      .replace(/^-|-$/g, "")
  );
}
