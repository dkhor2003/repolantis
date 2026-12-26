import { describe, expect, it } from "vitest";
import { parseRepoInput } from "./parse-repo-input.ts";

describe("parseRepoInput", () => {
  it("accepts the short owner/repo form", () => {
    expect(parseRepoInput("facebook/react")).toEqual({ owner: "facebook", repo: "react" });
  });

  it("ignores spaces around the input", () => {
    expect(parseRepoInput("  facebook/react  ")).toEqual({ owner: "facebook", repo: "react" });
  });

  it("accepts full GitHub URLs, with or without https:// and www.", () => {
    const expected = { owner: "facebook", repo: "react" };
    expect(parseRepoInput("https://github.com/facebook/react")).toEqual(expected);
    expect(parseRepoInput("http://github.com/facebook/react/")).toEqual(expected);
    expect(parseRepoInput("github.com/facebook/react")).toEqual(expected);
    expect(parseRepoInput("https://www.github.com/facebook/react")).toEqual(expected);
  });

  it("drops a trailing .git", () => {
    expect(parseRepoInput("https://github.com/facebook/react.git")).toEqual({
      owner: "facebook",
      repo: "react",
    });
  });

  it("reads the branch, tag or commit from tree, blob and commit URLs", () => {
    expect(parseRepoInput("https://github.com/facebook/react/tree/main")).toEqual({
      owner: "facebook",
      repo: "react",
      ref: "main",
    });
    expect(parseRepoInput("https://github.com/facebook/react/blob/v18.2.0/README.md")).toEqual({
      owner: "facebook",
      repo: "react",
      ref: "v18.2.0",
    });
    expect(parseRepoInput("https://github.com/facebook/react/commit/a1b2c3d")).toEqual({
      owner: "facebook",
      repo: "react",
      ref: "a1b2c3d",
    });
  });

  it("ignores query strings and #anchors", () => {
    expect(parseRepoInput("https://github.com/facebook/react?tab=readme#install")).toEqual({
      owner: "facebook",
      repo: "react",
    });
  });

  it("rejects input that is not a GitHub repository", () => {
    expect(parseRepoInput("")).toBeNull();
    expect(parseRepoInput("react")).toBeNull();
    expect(parseRepoInput("https://gitlab.com/facebook/react")).toBeNull();
    expect(parseRepoInput("https://github.com/facebook")).toBeNull();
    expect(parseRepoInput("facebook/react/extra")).toBeNull();
  });

  it("rejects owner and repo names GitHub would not allow", () => {
    expect(parseRepoInput("-facebook/react")).toBeNull();
    expect(parseRepoInput("face book/react")).toBeNull();
    expect(parseRepoInput("facebook/..")).toBeNull();
  });

  it("accepts SSH clone addresses", () => {
    expect(parseRepoInput("git@github.com:facebook/react.git")).toEqual({
        owner: "facebook",
        repo: "react"
    })
  })
});
