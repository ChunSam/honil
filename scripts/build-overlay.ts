import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { Layers } from "./overlay/assemble.ts";
import { writeReviews } from "./overlay/review.ts";
import { validateOverlay } from "./validate-overlay.ts";
export type { Overlay } from "./overlay/validate.ts";

export async function buildOverlay(
  root: string,
  production: boolean,
  layers?: Layers,
  review = false,
) {
  const result = await validateOverlay(root, layers, review);
  const features = result.features.filter(
    (f) => !production || f.properties.reviewed,
  );
  for (const { properties: p } of features)
    console.log(
      p.removeOnly
        ? p.id + " (removal only)"
        : `${p.id}: ${(p.unsupportedShare * 100).toFixed(2)}% unsupported`,
    );
  if (review) {
    if (features.length)
      await writeReviews(root, features, result.layers, result.places);
    return;
  }
  const out = join(root, "public/data/overlay");
  await mkdir(out, { recursive: true });
  await writeFile(
    join(root, "public/data/theories.json"),
    JSON.stringify(result.theories),
  );
  await writeFile(
    join(out, "east-asia.geojson"),
    JSON.stringify({ type: "FeatureCollection", features }),
  );
}

if (import.meta.main) {
  const review = process.argv.includes("--review");
  const production =
    !review &&
    (process.env.NODE_ENV === "production" ||
      process.argv.includes("--production"));
  await buildOverlay(
    join(import.meta.dirname, ".."),
    production,
    undefined,
    review,
  );
}
