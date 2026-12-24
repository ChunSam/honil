import { expect, it } from "vitest";
import { runCapture, frameDelay } from "../scripts/boundaries/atlas-load";
it("releases a batch before starting another and stops on completion", async () => {
  const events: string[] = [];
  await runCapture(async (release) => {
    release(() => events.push("dispose"));
    events.push("capture");
    return events.length === 1;
  });
  expect(events).toEqual(["capture", "dispose", "capture", "dispose"]);
});
it("releases failed captures without retrying corrupt data", async () => {
  let done = false;
  await expect(
    runCapture(async (release) => {
      release(() => {
        done = true;
      });
      throw Error("bad frame");
    }),
  ).rejects.toThrow("bad frame");
  expect(done).toBe(true);
});
it("gives the CPU a break even when rendering is slow", () => {
  expect(frameDelay(5)).toBe(145);
  expect(frameDelay(250)).toBe(50);
});
it("disposes the renderer before resuming in a fresh document", async () => {
  const events: string[] = [];
  await runCapture(
    async (release) => {
      release(() => events.push("disposed"));
      events.push("capture");
      return events.length === 1;
    },
    () => {
      events.push("reload");
    },
  );
  expect(events).toEqual(["capture", "disposed", "reload"]);
});
