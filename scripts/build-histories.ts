import { writeFile, mkdir } from "node:fs/promises";
import { validateHistories } from "./history/validate.ts";
import rows from "../data-src/histories.json" with { type: "json" };
const histories = validateHistories(rows);
console.log("Validated histories", rows.length, "published", histories.length);
if (!process.argv.includes("--validate")) {
  const dir = new URL("../public/data/", import.meta.url);
  await mkdir(dir, { recursive: true });
  await writeFile(new URL("histories.json", dir), JSON.stringify(histories));
}
