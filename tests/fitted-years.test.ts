import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import type { StoredFile } from "../src/data/fitted.ts";
import { displayStates, useStep } from "../scripts/boundaries/states.ts";

// A period can change its islands halfway, as 1815-1819 does in Dalmatia.
// Those years must not share one stored map.
test("every display state from 1500 has its own stored outlines", () => {
  useStep("detours");
  const states = displayStates(1500, 2024);
  const read = (file: string): StoredFile =>
    JSON.parse(
      readFileSync(
        "public/data/fitted/" + file.replace("topojson", "json"),
        "utf8",
      ),
    );
  const files = [...new Set(states.map((s) => s.file))];
  expect(
    files.flatMap((file) =>
      read(file).states.map(({ from, to }) => ({ start: from, end: to, file })),
    ),
  ).toEqual(states);
});
