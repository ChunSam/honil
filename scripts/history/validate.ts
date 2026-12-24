import { z } from "zod";
import profiles from "../../data-src/profiles.json" with { type: "json" };
import events from "../../data-src/events/events.json" with { type: "json" };
import dates from "../../data-src/geography-dates.json" with { type: "json" };
import { SLIDER_MIN_YEAR, SLIDER_MAX_YEAR } from "../../src/data/epochs.ts";

const year = z
  .int()
  .min(SLIDER_MIN_YEAR)
  .max(SLIDER_MAX_YEAR)
  .refine((y) => y !== 0)
  .nullable();
const identifier = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const milestone = z.strictObject({
  id: identifier,
  polity: z.string(),
  from: year,
  to: year,
  precision: z.enum(["year", "traditional", "approximate", "unknown"]),
  kind: z.enum(["origin", "capital", "event", "end", "name"]),
  title_ko: z.string().trim().min(1),
  capital: identifier.optional(),
  event: identifier.optional(),
  source: z.url({ protocol: /^https$/ }),
  confidence: z.int().min(1).max(3),
  reviewed: z.boolean(),
});
export type Milestone = z.infer<typeof milestone>;
export function validateHistories(input: unknown) {
  const rows = z.array(milestone).parse(input);
  const ids = new Set<string>();
  for (const r of rows) {
    function check(ok: unknown, label: string) {
      if (!ok) throw Error(r.id + " " + label);
    }
    check(!ids.has(r.id), "duplicate");
    ids.add(r.id);
    const profile = profiles.find((p) => p.id === r.polity);
    check(
      profile?.sources.some((s) => s.url === r.source),
      "missing profile or source",
    );
    if (r.precision === "unknown")
      check(r.from === null && r.to === null, "undated");
    else
      check(
        r.from !== null && r.to !== null && r.from <= r.to,
        "invalid interval",
      );
    if (r.precision !== "year")
      check(
        r.confidence <= 2 && !r.capital && !r.event,
        "unsupported precision",
      );
    if (r.event)
      check(
        events.some((e) => e.id === r.event && e.year === r.from),
        "missing or mismatched event",
      );
    if (r.capital)
      check(
        r.kind === "capital" &&
          dates.roles.some(
            (d) =>
              d.place === r.capital &&
              d.polity === r.polity &&
              d.role === "수도" &&
              r.from !== null &&
              r.to !== null &&
              r.from >= d.from &&
              r.to <= d.to,
          ),
        "unsupported marker",
      );
  }
  return rows.filter((r) => r.reviewed);
}
