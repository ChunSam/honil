import { it, expect } from "vitest";
import { packFrames, unpackFrames } from "../scripts/boundaries/atlas-packet";
it("preserves the key and binary content of every capture", () => {
  const frames = Array.from({ length: 16 }, (_, i) => ({
    key: "188-old-" + i + ".jpg",
    bytes: new Uint8Array([0xff, 0xd8, i, 0]),
  }));
  const packet = packFrames(frames);
  expect(unpackFrames(packet)).toEqual(frames);
  expect(() => unpackFrames(packet.slice(0, -1))).toThrow();
  expect(() => packFrames([...frames, frames[0]])).toThrow();
  expect(() => unpackFrames(new Uint8Array())).toThrow();
});
