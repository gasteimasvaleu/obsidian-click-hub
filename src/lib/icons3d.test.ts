import { describe, expect, it } from "vitest";
import { ICON_NAMES, icon3DSrc } from "./icons3d";

describe("icons3d", () => {
  it("has a picture for every name", () => {
    expect(ICON_NAMES.filter((name) => !icon3DSrc(name))).toEqual([]);
  });

  it("has no repeated name", () => {
    expect(new Set(ICON_NAMES).size).toBe(ICON_NAMES.length);
  });
});
