import { describe, expect, it } from "vitest";
import { isBinary, isNoise } from "./noise.ts";

describe("isNoise", () => {
  it.each([
    "pnpm-lock.yaml",
    "app/yarn.lock",
    "Cargo.lock",
    "public/app.min.js",
    "dist/index.js",
    "a/node_modules/b/c.js",
    "vendor/github.com/x/y.go",
  ])("%s is noise", (path) => {
    expect(isNoise(path)).toBe(true);
  });

  it.each(["src/index.ts", "lock.ts", "docs/vendor.md", "build/gulpfile.js"])(
    "%s is not noise",
    (path) => {
      expect(isNoise(path)).toBe(false);
    },
  );
});

describe("isBinary", () => {
  it("judges by extension, ignoring case", () => {
    expect(isBinary("assets/Logo.PNG")).toBe(true);
    expect(isBinary("fonts/inter.woff2")).toBe(true);
    expect(isBinary("src/png.ts")).toBe(false);
    expect(isBinary(".png")).toBe(false);
  });
});
