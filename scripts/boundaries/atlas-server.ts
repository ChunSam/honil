// Local visual regression target. Instrument the test build only.
import { build, preview } from "vite";
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
const root = "coverage/boundaries/screens/";
const port = 4221,
  host = "127.0.0.1";
const output = root + "stable/";
mkdirSync(output, { recursive: true });
const index = readFileSync(root + "index.json");
const allowed = new Set<string>();
for (const { v, frames, changed } of JSON.parse(index.toString()))
  for (const mode of changed ? ["old", "new"] : ["new"])
    for (let i = 0; i < frames.length; i++)
      allowed.add(v + "-" + mode + "-" + i + ".jpg");
const outDir = resolve(root + "app");
await build({
  base: "/",
  build: {
    outDir,
    copyPublicDir: false,
    rolldownOptions: { input: "scripts/boundaries/atlas.html" },
  },
  plugins: [
    {
      name: "boundary-test",
      enforce: "pre",
      transform(code, id) {
        if (id.endsWith("/src/globe/globe.ts"))
          return code.replace(
            "camera: () => formatCamera",
            "globe,updateCoast,camera: () => formatCamera",
          );
        if (id.endsWith("/src/globe/coast.ts"))
          return code.replace(
            "return Object.assign(update, {",
            "return Object.assign(update, { ready:()=> !detailed || [...wanted].every(id=>!detail.has(id)||fine.has(id)),",
          );
      },
    },
  ],
});
if (process.argv.includes("--build-only")) process.exit(0);
const saved = new Set(readdirSync(output).filter((k) => allowed.has(k)));
const server = await preview({
  configFile: false,
  build: { outDir },
  preview: { host, port, strictPort: true, cors: false },
  plugins: [
    {
      name: "local-captures",
      configurePreviewServer(s) {
        s.middlewares.use(async (req, res, next) => {
          const url = req.url ?? "";
          if (req.method === "GET" && url === "/plan") {
            res.setHeader("Cache-Control", "no-store");
            res.end(
              JSON.stringify({
                saved: [...saved],
                views: JSON.parse(index.toString()),
              }),
            );
            return;
          }
          if (
            req.method === "GET" &&
            /^\/data\/(base\/(coast(\/\d+)?\.json|-?\d+\.topojson)|names\/ko\.json|overlay\/east-asia\.geojson)$/.test(
              url,
            )
          ) {
            res.setHeader("Content-Type", "application/json");
            res.end(readFileSync("dist" + url));
            return;
          }
          if (req.method !== "POST" || !url.startsWith("/frames/"))
            return next();
          const file = url.slice(8);
          if (
            req.headers.origin !== "http://" + host + ":" + port ||
            !allowed.has(file) ||
            req.headers["content-type"] !== "image/jpeg"
          ) {
            res.statusCode = 403;
            res.end();
            return;
          }
          const buffers: Buffer[] = [];
          let size = 0;
          for await (const chunk of req) {
            size += chunk.length;
            if (size > 900000) {
              res.statusCode = 413;
              res.end();
              return;
            }
            buffers.push(chunk);
          }
          const bytes = Buffer.concat(buffers);
          if (bytes.readUInt16BE(0) !== 0xffd8) {
            res.statusCode = 400;
            res.end();
            return;
          }
          if (!saved.has(file)) {
            writeFileSync(output + file, bytes, { flag: "wx" });
            saved.add(file);
          }
          res.end("ok");
        });
      },
    },
  ],
});
server.printUrls();
