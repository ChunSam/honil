import { vi } from "vitest";

// Just enough of an element to drive one control without a browser.
export class FakeElement {
  hidden = false;
  open = false;
  disabled = false;
  value = "";
  className = "";
  scrollTop = 0;
  tabIndex = 0;
  dataset: Record<string, string> = {};
  style = { setProperty: vi.fn() };
  scrollIntoView = vi.fn();
  children: (FakeElement | string)[] = [];
  attributes = new Map<string, string>();
  parts = new Map<string, FakeElement>();
  listeners = new Map<string, (event: unknown) => void>();
  onclick?: (event: unknown) => void;
  oninput?: () => void;
  onkeydown?: (event: unknown) => void;
  onsubmit?: (event: unknown) => void;
  #text = "";

  get textContent(): string {
    return (
      this.#text +
      this.children
        .map((c) => (typeof c === "string" ? c : c.textContent))
        .join("")
    );
  }
  set textContent(text: string) {
    this.children = [];
    this.#text = text;
  }

  // Each selector names one lasting part, created on first use.
  querySelector(selector: string) {
    let part = this.parts.get(selector);
    if (!part) this.parts.set(selector, (part = new FakeElement()));
    return part;
  }
  contains(other: unknown): boolean {
    return (
      other === this ||
      [...this.parts.values(), ...this.children].some(
        (c) => typeof c !== "string" && c.contains(other),
      )
    );
  }
  setAttribute(name: string, value: string) {
    this.attributes.set(name, value);
  }
  append(...nodes: (FakeElement | string)[]) {
    this.children.push(...nodes);
  }
  replaceChildren(...nodes: (FakeElement | string)[]) {
    this.children = nodes;
  }
  addEventListener(type: string, listener: (event: unknown) => void) {
    this.listeners.set(type, listener);
  }
  focus() {
    fakeDocument.activeElement = this;
  }
  select() {}
  showModal() {
    this.open = true;
  }
  close() {
    this.open = false;
  }
}

export const fakeDocument = Object.assign(new FakeElement(), {
  activeElement: null as FakeElement | null,
  createElement: () => new FakeElement(),
});

export function stubDocument() {
  fakeDocument.parts.clear();
  fakeDocument.activeElement = null;
  vi.stubGlobal("document", fakeDocument);
  return fakeDocument;
}

export function keyEvent(key: string) {
  return { key, preventDefault: vi.fn(), stopPropagation: vi.fn() };
}
