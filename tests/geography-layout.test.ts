import { surface } from "../src/globe/surface";
import { it, expect } from "vitest";
import { scaleAt, intersects } from "../src/globe/geography";
it("uses visible dimensions and hysteresis at both thresholds", () => {
  expect(scaleAt(3, 900, 600, "local")).toBe("world");
  expect(scaleAt(0.08, 360, 210, "world")).toBe("local");
  expect(scaleAt(0.21, 360, 210, "world")).toBe("region");
  expect(scaleAt(0.21, 900, 600, "world")).toBe("local");
  expect(scaleAt(0.26, 900, 600, "local")).toBe("local");
  expect(scaleAt(0.26, 900, 600, "region")).toBe("region");
  expect(scaleAt(0.92, 900, 600, "region")).toBe("region");
  expect(scaleAt(0.92, 900, 600, "world")).toBe("world");
});
it("reserves space around markers and controls", () => {
  const box = { left: 0, top: 0, right: 40, bottom: 44 };
  expect(intersects(box, { ...box, left: 42 })).toBe(true);
  expect(intersects(box, { ...box, left: 50 })).toBe(false);
});

it("keeps surface layers ordered and bounds parallax even at maximum zoom", () => {
  const levels = [
    surface.land,
    surface.polity,
    surface.overlay,
    surface.path,
    surface.ocean,
  ];
  expect([...levels].sort((a, b) => a - b)).toEqual(levels);
  expect(new Set(levels).size).toBe(levels.length);
  // Include the built-in polygon stroke offset and the chord sag of a half-degree cell.
  expect(surface.ocean - surface.overlay).toBeGreaterThan(0.0001 + 0.00002);
  // Project a point 400 pixels off center at minimum camera altitude.
  const project = (h: number) => (400 * (1 + h) * 0.08) / (0.08 - h);
  expect(project(surface.path) - project(surface.polity)).toBeLessThan(1.1);
});
