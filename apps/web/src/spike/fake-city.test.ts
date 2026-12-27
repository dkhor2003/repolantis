import { describe, expect, it } from "vitest";
import { createFakeCity } from "./fake-city";

describe("createFakeCity", () => {
  it("creates the requested number of buildings with unique ids", () => {
    const city = createFakeCity(500, 1);
    expect(city).toHaveLength(500);
    expect(new Set(city.map((building) => building.id)).size).toBe(500);
  });

  it("is deterministic: the same seed gives the same city", () => {
    expect(createFakeCity(100, 7)).toEqual(createFakeCity(100, 7));
    expect(createFakeCity(100, 7)).not.toEqual(createFakeCity(100, 8));
  });

  it("gives every building a positive size", () => {
    for (const building of createFakeCity(1000, 3)) {
      expect(building.width).toBeGreaterThan(0);
      expect(building.depth).toBeGreaterThan(0);
      expect(building.height).toBeGreaterThan(0);
    }
  });
});
