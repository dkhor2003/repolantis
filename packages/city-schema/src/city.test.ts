import { describe, expect, it } from "vitest";
import { CitySchema, FileFlag, hasFlag } from "./city.ts";
import { sampleCity } from "./sample-city.ts";

describe("CitySchema", () => {
  it("accepts a valid city", () => {
    expect(CitySchema.safeParse(sampleCity()).success).toBe(true);
  });

  it("survives a round trip through JSON", () => {
    const text = JSON.stringify(sampleCity());
    expect(CitySchema.parse(JSON.parse(text))).toEqual(sampleCity());
  });

  it("rejects columns of different lengths", () => {
    const city = sampleCity();
    city.files.size.pop();
    const result = CitySchema.safeParse(city);
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.path).toEqual(["files", "size"]);
  });

  it("rejects a directory whose parent comes after it", () => {
    const city = sampleCity();
    city.dirs.parent[1] = 3;
    expect(CitySchema.safeParse(city).success).toBe(false);
  });

  it("rejects an unknown language", () => {
    const city = sampleCity();
    city.files.lang[0] = 99;
    expect(CitySchema.safeParse(city).success).toBe(false);
  });

  it("rejects a future version", () => {
    expect(CitySchema.safeParse({ ...sampleCity(), v: 2 }).success).toBe(false);
  });
});

describe("hasFlag", () => {
  it("reads single flags out of a combined number", () => {
    const flags = FileFlag.Noise | FileFlag.Binary;
    expect(hasFlag(flags, FileFlag.Noise)).toBe(true);
    expect(hasFlag(flags, FileFlag.Binary)).toBe(true);
    expect(hasFlag(flags, FileFlag.Symlink)).toBe(false);
  });
});
