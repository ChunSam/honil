import { fileURLToPath } from "node:url";
import { readFileSync } from "node:fs";
import { reviewedGroups, reviewedIslands } from "./scripts/reviewed-islands.ts";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [
    {
      name: "reviewed-islands",
      apply: "build",
      enforce: "pre",
      load(id) {
        if (/\/data-src\/display-(cuts|omissions)\.json$/.test(id))
          return JSON.stringify(
            JSON.parse(readFileSync(id, "utf8")).filter(
              (r: { reviewed: boolean }) => r.reviewed === true,
            ),
          );
        if (
          id.endsWith("/data-src/european-contacts.json") ||
          id.endsWith("/data-src/coastal-pockets.json") ||
          id.endsWith("/data-src/medieval-italian-peninsula.json") ||
          id.endsWith("/data-src/iberian-peninsula.json") ||
          id.endsWith("/data-src/italian-peninsula.json") ||
          id.endsWith("/data-src/medieval-anatolian-peninsula.json") ||
          id.endsWith("/data-src/anatolian-peninsula.json")
        )
          return JSON.stringify(
            reviewedIslands(JSON.parse(readFileSync(id, "utf8"))),
          );
        if (
          id.endsWith("/src/data/source-fragments.json") &&
          process.env.VITE_FRAGMENT_PREVIEW !== "1"
        )
          return JSON.stringify(
            JSON.parse(readFileSync(id, "utf8")).filter(
              (r: { reviewed: boolean }) => r.reviewed === true,
            ),
          );
        if (
          /\/src\/data\/(early-)?island-groups\.json$/.test(id) &&
          process.env.VITE_ISLAND_PREVIEW !== "1"
        )
          return JSON.stringify(
            reviewedGroups(JSON.parse(readFileSync(id, "utf8"))),
          );
        if (!/\/data-src\/[a-z0-9-]+-islands\.json$/.test(id)) return null;
        return JSON.stringify(
          reviewedIslands(JSON.parse(readFileSync(id, "utf8"))),
        );
      },
    },
  ],
  base: process.env.BASE_PATH ?? "/",
  // The packaged WebGPU module alone minifies to 720 kB. Use the matching
  // source entries together so both renderers share one Three.js core.
  resolve: {
    alias: [
      { find: /^three$/, replacement: "three/src/Three.js" },
      // Same answers, but indexed by latitude. See point-in-polygon.ts.
      {
        find: /^@turf\/boolean-point-in-polygon$/,
        replacement: fileURLToPath(
          new URL("src/globe/point-in-polygon.ts", import.meta.url),
        ),
      },
      // Swaps long diagonals that sink below the land. See cap-triangles.ts.
      {
        find: /^delaunator$/,
        replacement: fileURLToPath(
          new URL("src/globe/cap-triangles.ts", import.meta.url),
        ),
      },
      {
        find: /^earcut$/,
        replacement: fileURLToPath(
          new URL("src/globe/cap-ears.ts", import.meta.url),
        ),
      },
      // Same caps and strokes, but kept while their outline stays the same.
      {
        find: /^three-conic-polygon-geometry$/,
        replacement: fileURLToPath(
          new URL("src/globe/cap-mesh.ts", import.meta.url),
        ),
      },
      {
        find: /^three-geojson-geometry$/,
        replacement: fileURLToPath(
          new URL("src/globe/cap-stroke.ts", import.meta.url),
        ),
      },
      { find: /^three\/webgpu$/, replacement: "three/src/Three.WebGPU.js" },
      { find: /^three\/tsl$/, replacement: "three/src/Three.TSL.js" },
    ],
  },
  build: {
    rolldownOptions: {
      input: ["index.html", "about.html"],
      output: {
        codeSplitting: {
          includeDependenciesRecursively: false,
          groups: [
            {
              priority: 10,
              name: "three-webgl",
              test: /\/three\/src\/renderers\/(webgl\/|webxr\/|WebGLRenderer)/,
            },
            {
              priority: 10,
              name: "three-webgpu",
              test: /\/three\/src\/renderers\/(webgpu|webgl-fallback)\//,
            },
            {
              priority: 10,
              name: "three-nodes",
              test: /\/three\/src\/(Three\.TSL\.js|nodes|materials\/nodes|renderers\/common)/,
            },
            { name: "three-core", test: /\/three\/src\//, priority: 0 },
            { name: "h3", test: /\/h3-js\// },
            { name: "three-addons", test: /\/three\/examples\// },
          ],
        },
      },
    },
  },
});
