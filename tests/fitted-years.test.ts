import { readFileSync, readdirSync } from "node:fs";
import { expect, test } from "vitest";
import type { StoredFile } from "../src/data/fitted.ts";
import { displayStates, useStep } from "../scripts/boundaries/states.ts";

// A period can change its islands halfway, as 1815-1819 does in Dalmatia.
// Those years must not share one stored map.
test("every display state has its own stored outlines", () => {
  // While a recipe is a draft, the build stores nothing and names the draft.
  const dir = "public/data/fitted/";
  const index = JSON.parse(readFileSync(dir + "index.json", "utf8"));
  if (index.drafts) {
    expect(index.drafts.length).toBeGreaterThan(0);
    expect(readdirSync(dir)).toEqual(["index.json"]);
    return;
  }
  useStep("detours");
  const states = displayStates(-3000, 2024);
  const read = (file: string): StoredFile =>
    JSON.parse(readFileSync(dir + file.replace("topojson", "json"), "utf8"));
  const files = [...new Set(states.map((s) => s.file))];
  expect(
    files.flatMap((file) =>
      read(file).states.map(({ from, to }) => ({ start: from, end: to, file })),
    ),
  ).toEqual(states.map(({ start, end, file }) => ({ start, end, file })));
});
