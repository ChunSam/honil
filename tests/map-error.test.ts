import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { setupMapError } from "../src/panel/map-error";
import { type FakeElement, fakeDocument, stubDocument } from "./fake-dom";

let box: FakeElement;
let button: FakeElement;
let text: FakeElement;
let loading: FakeElement;
let main: FakeElement;

beforeEach(() => {
  stubDocument();
  vi.spyOn(console, "error").mockImplementation(() => {});
  box = fakeDocument.querySelector(".map-error");
  box.hidden = true;
  button = box.querySelector("button");
  text = box.querySelector("p");
  loading = fakeDocument.querySelector(".loading");
  main = fakeDocument.querySelector("main");
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const click = () => button.onclick!({});
const settle = () => new Promise((resolve) => setTimeout(resolve));

test("a failure offers a retry that repeats the task and clears on success", async () => {
  const error = setupMapError();
  const task = vi.fn().mockRejectedValueOnce(Error("offline"));
  await error.run(task);
  expect(box.hidden).toBe(false);
  expect(loading.hidden).toBe(true);
  expect(text.textContent).toContain("불러오지 못했습니다");
  expect(button.textContent).toBe("다시 시도");

  button.focus();
  click();
  expect(task).toHaveBeenCalledTimes(2);
  await settle();
  expect(box.hidden).toBe(true);
  expect(loading.hidden).toBe(false);
  // The button is gone, so keyboard users continue at the map.
  expect(fakeDocument.activeElement).toBe(main);
});

test("a pending retry says so, ignores more clicks and keeps focus on failure", async () => {
  const error = setupMapError();
  let fail!: (reason: Error) => void;
  const task = vi
    .fn()
    .mockRejectedValueOnce(Error("offline"))
    .mockReturnValueOnce(new Promise((_, reject) => (fail = reject)));
  await error.run(task);
  button.focus();
  click();
  click();
  expect(task).toHaveBeenCalledTimes(2);
  expect(box.hidden).toBe(false);
  expect(button.attributes.get("aria-disabled")).toBe("true");
  expect(text.textContent).toContain("다시 불러오는 중");

  fail(Error("still offline"));
  await settle();
  expect(button.attributes.get("aria-disabled")).toBe("false");
  expect(text.textContent).toContain("불러오지 못했습니다");
  expect(fakeDocument.activeElement).toBe(button);
  click();
  expect(task).toHaveBeenCalledTimes(3);
});

test("an older success leaves a newer failure in place", async () => {
  const error = setupMapError();
  let finish!: () => void;
  const old = error.run(() => new Promise<void>((r) => (finish = r)));
  await error.run(() => Promise.reject(Error("offline")));
  finish();
  await old;
  expect(box.hidden).toBe(false);
});

test("a shared request still reports when a later task returned early", async () => {
  // Two years of one epoch: the switcher skips the second request.
  const error = setupMapError();
  let fail!: (reason: Error) => void;
  const first = error.run(() => new Promise<void>((_, r) => (fail = r)));
  await error.run(async () => {});
  fail(Error("offline"));
  await first;
  expect(box.hidden).toBe(false);
});

test("clearing hides the message without stealing focus from another control", async () => {
  const error = setupMapError();
  await error.run(() => Promise.reject(Error("offline")));
  const slider = fakeDocument.querySelector("#year");
  slider.focus();
  error.clear();
  expect(box.hidden).toBe(true);
  expect(fakeDocument.activeElement).toBe(slider);
  // A change during the retry starts the next failure with a usable button.
  await error.run(() => Promise.reject(Error("offline")));
  expect(button.attributes.get("aria-disabled")).toBe("false");
});
