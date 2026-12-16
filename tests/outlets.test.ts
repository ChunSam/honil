import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import type { Geography } from "../src/data/geography";
import { outlets } from "../scripts/coastal-tiles";
import { Triangle, Vector3 } from "three";
import type { CoastTile } from "../src/globe/world-coast";

function waterAt(x: number, y: number, overview: CoastTile[] | null) {
  const col = Math.floor((x + 180) / 10),
    row = Math.floor((y + 90) / 10);
  const tile: CoastTile = overview
    ? overview[row * 36 + col]
    : JSON.parse(
        readFileSync(
          "public/data/base/coast/" + (row * 36 + col) + ".json",
          "utf8",
        ),
      );
  if (typeof tile === "number") return tile === 0;
  const u = Math.floor(2 * x),
    v = Math.floor(2 * y);
  const cell = tile[(v + 180 - row * 20) * 20 + (u + 360 - col * 20)];
  if (typeof cell === "number") return cell === 0;
  const [points, , water] = cell;
  const p = new Vector3((x - u / 2) * 1e6, (y - v / 2) * 1e6, 0);
  const point = (i: number) =>
    new Vector3(points[water[i] * 2], points[water[i] * 2 + 1], 0);
  for (let i = 0; i < water.length; i += 3) {
    const face = new Triangle(point(i), point(i + 1), point(i + 2));
    if (face.closestPointToPoint(p, new Vector3()).distanceTo(p) < 1)
      return true;
  }
  return false;
}

const file = "public/data/geography.json";
it.skipIf(!existsSync(file))(
  "touches water at both scales at every configured outlet",
  () => {
    const { rivers }: Geography = JSON.parse(readFileSync(file, "utf8"));
    const { overview } = JSON.parse(
      readFileSync("public/data/base/coast.json", "utf8"),
    );
    expect(rivers.filter((r) => r.estuary)).toHaveLength(9);
    for (const [id, { ends }] of Object.entries(outlets)) {
      const river = rivers.find((r) => r.id === id)!;
      const { links } = river.estuary!;
      for (const [i, end] of ends) {
        const mouth = river.lines[i].at(end)!;
        expect(river.simple[i].at(end)).toEqual(mouth);
        const link = links.find((l) => l[0].join() === mouth.join());
        const [x, y] = link?.[1] ?? mouth;
        expect(waterAt(x, y, null), id).toBe(true);
        expect(waterAt(x, y, overview), id + " overview").toBe(true);
      }
    }
    const get = (id: string) => rivers.find((r) => r.id === id)!.lines;
    expect(get("namhan")[0].at(-1)).toEqual(get("han")[0][0]);
    expect(get("nile")[1].at(-1)).toEqual(get("nile")[6][0]);
    expect(get("nile")[6]).toContainEqual(get("nile")[7][0]);
    expect(get("rhine")[0].at(-1)).toEqual(get("rhine")[1][0]);
  },
);

it.skipIf(!existsSync(file))(
  "follows the shared Maas channel between Waal reaches at both scales",
  () => {
    const { rivers }: Geography = JSON.parse(readFileSync(file, "utf8"));
    const rhine = rivers.find((r) => r.id === "rhine")!;
    for (const parts of [rhine.lines, rhine.simple]) {
      expect(parts[3]?.[0]).toEqual(parts[1].at(-1));
      expect(parts[3]?.at(-1)).toEqual(parts[2][0]);
    }
    expect(rhine.lines[3]).toHaveLength(7);
  },
);
