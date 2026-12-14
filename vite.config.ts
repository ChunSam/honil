import { defineConfig } from "vite";

export default defineConfig({
  base: process.env.BASE_PATH ?? "/",
  // The packaged WebGPU module alone minifies to 720 kB. Use the matching
  // source entries together so both renderers share one Three.js core.
  resolve: {
    alias: [
      { find: /^three$/, replacement: "three/src/Three.js" },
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
