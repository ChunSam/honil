import { afterEach, expect, test, vi } from "vitest";
import registry from "../data-src/theories.json";
import type { Theory } from "../src/data/theories";
import { setupTheories } from "../src/panel/theories";
import { FakeElement, fakeDocument, stubDocument } from "./fake-dom";

afterEach(() => vi.unstubAllGlobals());

const theories = registry as Theory[];
const groups = [...new Set(theories.map((t) => t.group))].map(
  (id) => [id, theories.filter((t) => t.group === id)] as const,
);

function setup(group: Theory[], mobile: boolean) {
  const document = stubDocument();
  vi.stubGlobal("window", { matchMedia: () => ({ matches: mobile }) });
  const choices = new Map<string, string>();
  const onChange = vi.fn((t: Theory) => choices.set(t.group, t.id));
  const show = setupTheories(choices, onChange);
  show([group]);
  const fieldset = () =>
    document.querySelector(".theories").querySelector(".groups")
      .children[0] as FakeElement;
  const parts = () => fieldset().children as FakeElement[];
  return {
    show,
    onChange,
    fieldset,
    reading: () => parts().at(-1)!,
    radios: () =>
      parts()
        .slice(1, -1)
        .map(
          (label) =>
            label.children[0] as FakeElement & {
              checked: boolean;
              onchange: () => void;
            },
        ),
  };
}

test("covers all three registered theory groups", () => {
  expect(groups).toHaveLength(3);
});

test.each(groups)(
  "%s compares choices beside a collapsed explanation on mobile",
  (_, group) => {
    const { show, onChange, fieldset, reading, radios } = setup(group, true);
    expect(radios()).toHaveLength(2);
    expect(reading().className).toBe("theory-reading");
    expect(reading().open).toBe(false);

    const field = fieldset();
    const other = group.findIndex((t) => !t.default);
    reading().open = true;
    radios()[other].onchange();
    expect(onChange).toHaveBeenCalledWith(group[other]);
    expect(reading().open).toBe(true);
    expect(reading().textContent).toContain(group[other].description_ko);

    // The same question keeps its controls, and a return visit its choice.
    show([group]);
    expect(fieldset()).toBe(field);
    show([]);
    show([group]);
    expect(radios()[other].checked).toBe(true);
  },
);

test("desktop starts with the explanation open", () => {
  expect(setup(groups[0][1], false).reading().open).toBe(true);
});

test("the map label names the applied theory and follows the choice", () => {
  const group = groups.find(([id]) => id === "silla-north")![1];
  const { show, radios } = setup(group, true);
  const context = fakeDocument.querySelector(".theory-context-text");
  expect(context.textContent).toBe(
    "통일 직후 신라의 북쪽 경계 · 대동강~원산만 (교과서)",
  );
  radios()[1].onchange();
  // main.ts renders again after each choice.
  show([group]);
  expect(context.textContent).toContain("예성강~안변");
});
