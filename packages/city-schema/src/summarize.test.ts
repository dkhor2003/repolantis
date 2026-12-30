import { describe, expect, it } from "vitest";
import { sampleCity } from "./sample-city.ts";
import { summarizeCity } from "./summarize.ts";

describe("summarizeCity", () => {
  it("counts files, leaving noise out of the totals", () => {
    const summary = summarizeCity(sampleCity());
    expect(summary.files).toBe(6);
    expect(summary.noiseFiles).toBe(1);
    expect(summary.dirs).toBe(3);
    expect(summary.bytes).toBe(13000);
  });

  it("ranks languages by size", () => {
    const { languages } = summarizeCity(sampleCity());
    expect(languages.map((language) => language.name)).toEqual(["Markdown", "TSX", "TypeScript"]);
    expect(languages[0]?.share).toBeCloseTo(0.525);
  });

  it("groups small languages into Other", () => {
    const { languages } = summarizeCity(sampleCity(), 1);
    expect(languages.map((language) => language.name)).toEqual(["Markdown", "Other"]);
    expect(languages[1]?.bytes).toBe(3800);
  });
});
