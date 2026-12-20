import { it, expect } from "vitest";
import { islandVersions } from "../src/data/roman-islands";

it("confines the four Korean coastal corrections to the partial source slices", () => {
  for (let year = 500; year <= 999; year++) {
    for (const preview of [false, true]) {
      const actual = islandVersions(year, preview)
        .filter((k) =>
          /^(?:island:silla-757|island:goryeo-(?:947|994))-(geoje|namhae|jindo|ganghwa)$/.test(
            k,
          ),
        )
        .sort();
      const period =
        year >= 757 && year <= 891
          ? "silla-757"
          : year >= 947 && year <= 982
            ? "goryeo-947"
            : year >= 994 && year <= 995
              ? "goryeo-994"
              : "";
      expect(actual).toEqual(
        period
          ? ["ganghwa", "geoje", "jindo", "namhae"].map(
              (name) => "island:" + period + "-" + name,
            )
          : [],
      );
    }
  }
});
