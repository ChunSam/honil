import { readdirSync, readFileSync } from "node:fs";

// A review document opens with its status. Later lines may quote old drafts.
export function awaitsReview(markdown: string) {
  const first = markdown.split("\n").find((line) => line.trim()) ?? "";
  return /^awaiting (human )?review/i.test(first.replace(/^[\s#*_>]+/, ""));
}

// Coasts are built with draft fragment recipes, so a draft must not ship.
export const draftIds = (recipes: { id: string; reviewed: boolean }[]) =>
  recipes.filter((r) => r.reviewed !== true).map((r) => r.id);

if (import.meta.main) {
  const dir = "docs/review/";
  const open = readdirSync(dir).filter(
    (f) => f.endsWith(".md") && awaitsReview(readFileSync(dir + f, "utf8")),
  );
  const file = "data-src/source-fragments.json";
  const waiting = [
    ...open.map((f) => dir + f),
    ...draftIds(JSON.parse(readFileSync(file, "utf8"))).map(
      (id) => `${file}: ${id}`,
    ),
  ];
  if (waiting.length) {
    console.error(
      "Not ready to merge. Awaiting human review:\n" +
        waiting.map((f) => "  " + f).join("\n"),
    );
    process.exitCode = 1;
  } else console.log("No review document awaits a human.");
}
