import { describe, expect, it } from "vitest";
import { detectLanguage, languageColor, UNKNOWN_COLOR } from "./detect-language.ts";

describe("detectLanguage", () => {
  it.each([
    ["src/App.tsx", "TSX"],
    ["src/index.ts", "TypeScript"],
    ["lib/util.H", "C"],
    ["Makefile", "Makefile"],
    ["docker/Dockerfile", "Dockerfile"],
    ["README.md", "Markdown"],
  ])("%s is %s", (path, language) => {
    expect(detectLanguage(path)).toBe(language);
  });

  it("returns undefined when it cannot tell", () => {
    expect(detectLanguage("LICENSE.unknownext")).toBeUndefined();
    expect(detectLanguage("bin/run")).toBeUndefined();
    expect(detectLanguage(".mystery")).toBeUndefined();
  });

  it("is not fooled by names that exist on every object", () => {
    expect(detectLanguage("weird.constructor")).toBeUndefined();
    expect(detectLanguage("weird.toString")).toBeUndefined();
  });
});

describe("languageColor", () => {
  it("uses GitHub's colors, with gray as a fallback", () => {
    expect(languageColor("TypeScript")).toBe("#3178c6");
    expect(languageColor("Not A Language")).toBe(UNKNOWN_COLOR);
  });
});
