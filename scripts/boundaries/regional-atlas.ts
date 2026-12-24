import { unpackFrames } from "./atlas-packet.ts";
import { createServer } from "node:http";
import {
  linkSync,
  unlinkSync,
  readFileSync,
  writeFileSync,
  mkdirSync,
  existsSync,
} from "node:fs";
import {
  name,
  sam500,
  america500,
  africa500,
  africaCE,
  europe500,
  west500,
  europeCE,
  westCE,
  centralCE,
  southCE,
  seaCE,
  south500,
  sea500,
  east500,
  eastCE,
  africa,
  europe,
  west,
  central,
  south,
  out as normalOut,
  root,
  hash,
  get,
} from "./regional-views.ts";
const lossless = process.argv.includes("--lossless");
const detail = process.argv.includes("--gozo-detail");
const gozo = detail || process.argv.includes("--gozo-regression");
const malta = process.argv.includes("--malta-regression");
const eastern = process.argv.includes("--eastern-regression");
const roman = process.argv.includes("--rome-regression");
const maltese = process.argv.includes("--maltese-ce");
const tunisian = process.argv.includes("--tunisian-ce");
const stroke = name === "2-east-asia" && process.argv.includes("--stroke");
const crossAfrica = process.argv.includes("--africa-regression");
const out = crossAfrica
  ? root + "africa-500-regression/screens/"
  : stroke
    ? root + "east-500-stroke/screens/"
    : tunisian
      ? root + "tunisian-ce/screens/"
      : maltese
        ? root + "maltese-ce/screens/"
        : lossless
          ? root +
            (name === "3-north-america-caribbean-replay"
              ? "america-1000-lossless/screens/"
              : europe500
                ? name === "3-europe"
                  ? "europe-1000-lossless/screens/"
                  : "europe-500-lossless/screens/"
                : west500
                  ? name === "3-west-asia-aegean"
                    ? "west-1000-lossless/screens/"
                    : "west-500-lossless/screens/"
                  : south500
                    ? name === "3-south-asia"
                      ? "south-1000-lossless/screens/"
                      : "south-500-lossless/screens/"
                    : sea500
                      ? name === "3-southeast-asia"
                        ? "sea-1000-lossless/screens/"
                        : "sea-500-lossless/screens/"
                      : east500
                        ? name === "3-east-asia"
                          ? "east-1000-lossless/screens/"
                          : "east-500-lossless/screens/"
                        : africa500
                          ? name === "3-africa-atlantic"
                            ? "africa-1000-lossless/screens/"
                            : "africa-500-lossless/screens/"
                          : africaCE
                            ? "africa-ce-lossless/screens/"
                            : europeCE
                              ? "europe-ce-lossless/screens/"
                              : westCE
                                ? "west-ce-lossless/screens/"
                                : centralCE
                                  ? name === "3-central-north-asia"
                                    ? "central-1000-lossless/screens/"
                                    : "central-ce-lossless/screens/"
                                  : southCE
                                    ? "south-ce-lossless/screens/"
                                    : seaCE
                                      ? "sea-lossless/screens/"
                                      : eastCE
                                        ? "ce-lossless/screens/"
                                        : "lossless/screens/")
          : gozo
            ? root +
              (detail ? "gozo-detail/screens/" : "gozo-regression/screens/")
            : malta
              ? root + "malta-regression/screens/"
              : eastern
                ? root + "eastern-regression/screens/"
                : roman
                  ? root + "roman-regression/screens/"
                  : normalOut;
const index = out + "index.json",
  views = get(index);
const extension = lossless ? ".png" : ".jpg";
const folder = out + hash(readFileSync(index)) + "/";
mkdirSync(folder, { recursive: true });
const expected = new Set<string>();
for (const { v, frames, changed } of views)
  for (const mode of changed ? ["old", "new"] : ["new"])
    for (let i = 0; i < frames.length; i++)
      expected.add(v + "-" + mode + "-" + i + extension);
const host = "127.0.0.1",
  port = crossAfrica
    ? 4289
    : europe500
      ? lossless
        ? 4288
        : 4287
      : west500
        ? lossless
          ? 4286
          : 4285
        : name === "2-central-north-asia"
          ? 4282
          : south500
            ? lossless
              ? 4281
              : 4280
            : sea500
              ? lossless
                ? 4279
                : 4278
              : stroke
                ? 4276
                : east500
                  ? lossless
                    ? 4275
                    : 4274
                  : sam500 || america500 || name === "1-north-america-caribbean"
                    ? 4261
                    : africa500
                      ? lossless
                        ? 4291
                        : 4290
                      : africaCE
                        ? lossless
                          ? 4260
                          : 4259
                        : tunisian
                          ? 4257
                          : maltese
                            ? 4255
                            : europeCE
                              ? lossless
                                ? 4253
                                : 4252
                              : westCE
                                ? lossless
                                  ? 4251
                                  : 4249
                                : centralCE
                                  ? lossless
                                    ? 4248
                                    : 4247
                                  : southCE
                                    ? lossless
                                      ? 4246
                                      : 4245
                                    : seaCE
                                      ? lossless
                                        ? 4244
                                        : 4243
                                      : eastCE
                                        ? lossless
                                          ? 4242
                                          : 4241
                                        : name === "0-north-america-caribbean"
                                          ? 4240
                                          : lossless
                                            ? europe
                                              ? 4234
                                              : 4232
                                            : gozo
                                              ? detail
                                                ? 4239
                                                : 4238
                                              : malta
                                                ? 4237
                                                : eastern
                                                  ? 4235
                                                  : roman
                                                    ? 4231
                                                    : africa
                                                      ? 4236
                                                      : europe
                                                        ? 4233
                                                        : west
                                                          ? 4227
                                                          : central
                                                            ? 4226
                                                            : south
                                                              ? 4225
                                                              : 4224,
  origin = "http://" + host + ":" + port;
const app = root + "screens/app";
const remaining = new Set([...expected].filter((k) => !existsSync(folder + k)));
const server = createServer(async (req, res) => {
  const url = req.url ?? "";
  res.setHeader("Cache-Control", "no-store");
  try {
    if (req.headers.host !== host + ":" + port) throw Error();
    if (req.method === "GET") {
      if (url === "/plan")
        return res.end(
          JSON.stringify({
            packets: true,
            views: lossless
              ? views.map((view: object) => ({ ...view, lossless }))
              : views,
            saved: [...expected].filter((k) => !remaining.has(k)),
          }),
        );
      if (url === "/") {
        res.setHeader("Content-Type", "text/html; charset=utf-8");
        return res.end(
          readFileSync(app + "/scripts/boundaries/atlas.html", "utf8").replace(
            name === "3-polar-remote" ||
              crossAfrica ||
              europe500 ||
              west500 ||
              name === "2-central-north-asia" ||
              south500 ||
              sea500 ||
              east500 ||
              sam500 ||
              america500 ||
              name === "1-north-america-caribbean" ||
              africa500 ||
              africaCE ||
              tunisian ||
              maltese ||
              europeCE ||
              westCE ||
              centralCE ||
              southCE ||
              seaCE ||
              eastCE
              ? "기원전 동아시아"
              : "동아시아",
            name === "3-polar-remote"
              ? "1000~1499년 극지·원격 도서"
              : name === "2-central-north-asia"
                ? "서기 500~999년 중앙·북아시아"
                : crossAfrica
                  ? "아프리카 도서 회귀"
                  : europe500
                    ? name === "3-europe"
                      ? "서기 1000~1499년 유럽"
                      : "서기 500~999년 유럽"
                    : west500
                      ? name === "3-west-asia-aegean"
                        ? "서기 1000~1499년 서아시아"
                        : "서기 500~999년 서아시아"
                      : south500
                        ? name === "3-south-asia"
                          ? "서기 1000~1499년 남아시아"
                          : "서기 500~999년 남아시아"
                        : sea500
                          ? name === "3-southeast-asia"
                            ? "서기 1000~1499년 동남아시아"
                            : "서기 500~999년 동남아시아"
                          : east500
                            ? name === "3-east-asia"
                              ? "서기 1000~1499년 동아시아"
                              : "서기 500~999년 동아시아"
                            : sam500 ||
                                america500 ||
                                name === "1-north-america-caribbean"
                              ? sam500
                                ? name === "3-south-america"
                                  ? "1000~1499년 남미"
                                  : "서기 500~999년 남미"
                                : america500
                                  ? name === "3-north-america-caribbean-replay"
                                    ? "1000~1499년 북미·카리브"
                                    : "서기 500~999년 북미·카리브"
                                  : "서기 1~499년 북미·카리브"
                              : africa500
                                ? name === "3-africa-atlantic"
                                  ? "서기 1000~1499년 아프리카"
                                  : "서기 500~999년 아프리카"
                                : africaCE
                                  ? "서기 1~499년 아프리카"
                                  : tunisian
                                    ? "튀니지 세 섬"
                                    : maltese
                                      ? "서기 1~394년 몰타·고조섬"
                                      : europeCE
                                        ? "서기 1~499년 유럽"
                                        : westCE
                                          ? "서기 1~499년 서아시아"
                                          : centralCE
                                            ? name === "3-central-north-asia"
                                              ? "서기 1000~1499년 중앙·북아시아"
                                              : "서기 1~499년 중앙·북아시아"
                                            : southCE
                                              ? "서기 1~499년 남아시아"
                                              : seaCE
                                                ? "서기 1~499년 동남아시아"
                                                : eastCE
                                                  ? "서기 1~499년 동아시아"
                                                  : lossless
                                                    ? "무손실"
                                                    : gozo
                                                      ? "고조섬"
                                                      : malta
                                                        ? "몰타"
                                                        : eastern
                                                          ? "동지중해"
                                                          : roman
                                                            ? "로마 본섬"
                                                            : name ===
                                                                "0-north-america-caribbean"
                                                              ? "북미·카리브"
                                                              : africa
                                                                ? "아프리카"
                                                                : europe
                                                                  ? "유럽"
                                                                  : west
                                                                    ? "서아시아"
                                                                    : central
                                                                      ? "중앙·북아시아"
                                                                      : south
                                                                        ? "남아시아"
                                                                        : "동남아시아",
          ),
        );
      }
      if (/^\/assets\/[\w-]+\.js$/.test(url)) {
        res.setHeader("Content-Type", "application/javascript");
        return res.end(readFileSync(app + url));
      }
      if (
        /^\/data\/(base\/(coast(\/\d+)?\.json|-?\d+\.topojson)|names\/ko\.json|overlay\/east-asia\.geojson)$/.test(
          url,
        )
      )
        return res.end(readFileSync("dist" + url));
    }
    if (
      req.method !== "POST" ||
      req.headers.origin !== origin ||
      url !== "/packet" ||
      req.headers["content-type"] !== "application/octet-stream"
    )
      throw Error();
    const chunks = [];
    let length = 0;
    for await (const chunk of req) {
      length += chunk.length;
      if (length > 16 * 900000 + 2048) throw Error();
      chunks.push(chunk);
    }
    const frames = unpackFrames(Buffer.concat(chunks));
    for (const { key, bytes } of frames)
      if (
        !remaining.has(key) ||
        bytes[0] !== (lossless ? 0x89 : 0xff) ||
        bytes[1] !== (lossless ? 0x50 : 0xd8)
      )
        throw Error();
    for (const { key: file, bytes } of frames) {
      // Readers following the run must see either a complete frame or no file.
      const staging = out + "." + process.pid + "-" + file;
      writeFileSync(staging, bytes, { flag: "wx" });
      try {
        linkSync(staging, folder + file);
      } finally {
        unlinkSync(staging);
      }
      remaining.delete(file);
    }
    res.end("ok");
    if (!remaining.size) server.close();
  } catch {
    res.statusCode = 400;
    res.end();
  }
});
if (remaining.size)
  server.listen(port, host, async () => {
    console.log(origin, remaining.size);
    if (process.argv.includes("--capture")) {
      try {
        const { captureAtlas } = await import("./atlas-browser.ts");
        await captureAtlas(origin, remaining);
        console.log("All frames saved", expected.size);
      } catch (error) {
        console.error(error);
        process.exitCode = 1;
      } finally {
        if (server.listening) server.close();
      }
    }
  });
else console.log("All frames saved", expected.size);
