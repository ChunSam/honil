import { z } from "zod";
import { SLIDER_MIN_YEAR, SLIDER_MAX_YEAR } from "../../src/data/epochs.ts";
import { yearToSlider } from "../../src/timeline/year.ts";
import type { Point } from "../overlay/assemble.ts";

const text = z.string().regex(/\S/);
const source = z.strictObject({
  title: text,
  url: z.url({ protocol: /^https?$/ }).regex(/^https?:\/\/[^/\s]/i),
});
const event = z.strictObject({
  id: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  year: z
    .int()
    .min(SLIDER_MIN_YEAR)
    .max(SLIDER_MAX_YEAR)
    .refine((y) => y !== 0, "No year zero"),
  region: z.enum(["east", "west", "other"]),
  title_ko: text,
  summary_ko: text.refine((s) => {
    const count = s.match(/[.!?。！？]+(?=\s|$)/gu)?.length ?? 0;
    return count >= 2 && count <= 3 && /[.!?。！？]$/u.test(s.trim());
  }, "Expected 2–3 complete sentences"),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  place_ko: text,
  place_wikidata: z.string().regex(/^Q[1-9]\d*$/),
  // Why the map does not show the subject yet, and the first year that does.
  map_note: z.strictObject({ text_ko: text, year: z.int() }).optional(),
  sources: z.array(source).min(1),
});
export const events = z.array(event).min(1);
// Keep this list in sync with Korean pins. Events abroad are handled by ID.
const koreanPlaces = new Set(
  "Q8684 Q18808 Q491098 Q50249 Q109079 Q494786 Q16520 Q562529 Q42141 Q495167 Q41283 Q12619041 Q42073".split(
    " ",
  ),
);
const koreanHosts = new Set(["contents.history.go.kr", "encykorea.aks.ac.kr"]);

export function validateEvents(input: unknown, places: Record<string, Point>) {
  return events
    .superRefine((rows, ctx) => {
      const seen = new Set<string>();
      for (const [i, row] of rows.entries()) {
        const error = (field: string, message: string) =>
          ctx.addIssue({
            code: "custom",
            path: [i, field],
            message: row.id + " " + message,
          });
        if (seen.has(row.id)) error("id", "Duplicate id");
        seen.add(row.id);
        // Further away than 25 years the event would close itself.
        if (row.map_note) {
          const wait = yearToSlider(row.map_note.year) - yearToSlider(row.year);
          if (wait < 1 || wait > 25)
            error("map_note", "Expected a year up to 25 years later");
        }
        const point = places[row.place_wikidata];
        if (
          !point ||
          Math.abs(row.lng - point[0]) > 1e-5 ||
          Math.abs(row.lat - point[1]) > 1e-5
        )
          error(
            "place_wikidata",
            "Missing or inconsistent P625: " + row.place_wikidata,
          );
        const hosts = row.sources.map(
          (s) => URL.parse(s.url)?.hostname.replace(/\.$/, "") ?? "",
        );
        if (hosts.every((h) => /(^|\.)wikipedia\.org$/.test(h)))
          error("sources", "Provide a non-Wikipedia source");
        if (
          (koreanPlaces.has(row.place_wikidata) ||
            row.id === "founding-of-balhae" ||
            row.id === "korean-provisional-government") &&
          hosts.some((h) => !koreanHosts.has(h))
        )
          error("sources", "Use Korean history sources only");
      }
    })
    .parse(input)
    .sort((a, b) => a.year - b.year);
}
