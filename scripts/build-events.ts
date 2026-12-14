import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { events, validateEvents } from "./events/validate.ts";
import { loadPlaces } from "./overlay/sources.ts";

const root = join(import.meta.dirname, "..");
const rows = events.parse(
  JSON.parse(await readFile(join(root, "data-src/events/events.json"), "utf8")),
);
// Keep the event ID set separate from the overlay's places.json cache.
const { places, errors } = await loadPlaces(
  join(root, "data-raw/events"),
  rows.map((row) => row.place_wikidata),
);
if (errors.size) throw new Error([...errors.values()].join("\n"));
const sorted = validateEvents(rows, places);
console.log("Validated " + sorted.length + " events");
if (!process.argv.includes("--validate")) {
  const out = join(root, "public/data/events");
  await mkdir(out, { recursive: true });
  await writeFile(join(out, "events.json"), JSON.stringify(sorted));
}
