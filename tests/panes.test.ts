import { expect, it, vi } from "vitest";
import { pane, interpretation } from "../src/timeline/panes";
import theories from "../data-src/theories.json";
import type { Theory } from "../src/data/theories";
it("keeps the last request, ignores old failures and invalidates on exit", async () => {
  let fail!: (error: Error) => void;
  const a = pane<string>(),
    slow = new Promise<string>((_, reject) => {
      fail = reject;
    });
  const old = a.load("a", () => slow);
  expect(a.ready()).toBeUndefined();
  expect(await a.load("b", async () => "new")).toBe("new");
  fail(Error("stale"));
  expect(await old).toBeUndefined();
  expect(a.ready()).toBe("new");
  const late = a.load("c", async () => "late");
  a.reset();
  expect(await late).toBeUndefined();
  expect(a.ready()).toBeUndefined();
});
it("isolates failure, retries and shares pending work for unchanged epochs", async () => {
  const a = pane<string>(),
    b = pane<string>(),
    fetch = vi.fn(async () => "A");
  a.selection = "one";
  expect(b.selection).toBeUndefined();
  const both = await Promise.all([a.load("one", fetch), a.load("one", fetch)]);
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(both.at(-1)).toBe("A");
  await expect(
    b.load("x", async () => {
      throw Error("offline");
    }),
  ).rejects.toThrow();
  expect(a.ready()).toBe("A");
  expect(await b.load("x", async () => "retry")).toBe("retry");
});
it("only applies the selected Silla theory where active", () => {
  for (const t of theories.filter((t) => t.group === "silla-north")) {
    const choices = new Map([[t.group, t.id]]);
    expect(interpretation(675, theories as Theory[], choices).has(t.id)).toBe(
      false,
    );
    expect(interpretation(676, theories as Theory[], choices).has(t.id)).toBe(
      true,
    );
  }
});
import { mapPane } from "../src/timeline/panes";
it("blocks interaction outside coverage", async () => {
  const a = mapPane([]);
  await expect(a.show(475, [], new Set())).rejects.toThrow();
  expect(a.state.ready()).toBeUndefined();
});
