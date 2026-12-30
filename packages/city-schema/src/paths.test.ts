import { describe, expect, it } from "vitest";
import { dirPath, filePath } from "./paths.ts";
import { sampleCity } from "./sample-city.ts";

describe("paths", () => {
  const city = sampleCity();

  it("builds directory paths from the parent column", () => {
    expect(dirPath(city, 0)).toBe("");
    expect(dirPath(city, 2)).toBe("src/components");
  });

  it("builds file paths", () => {
    expect(filePath(city, 0)).toBe("README.md");
    expect(filePath(city, 3)).toBe("src/components/Button.tsx");
  });
});
