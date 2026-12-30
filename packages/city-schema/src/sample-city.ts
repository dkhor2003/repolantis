import { type City, FileFlag } from "./city.ts";

// A tiny, valid city for tests. Seven files in four directories.
export function sampleCity(): City {
  return {
    v: 1,
    source: { kind: "github", owner: "octo", repo: "demo", ref: "main", commit: "a".repeat(40) },
    generatedAt: "2026-12-18T12:00:00.000Z",
    truncated: false,
    langs: [
      { name: "Markdown", color: "#083fa1" },
      { name: "TSX", color: "#3178c6" },
      { name: "TypeScript", color: "#3178c6" },
      { name: "YAML", color: "#cb171e" },
    ],
    dirs: {
      name: ["", "src", "components", "docs"],
      parent: [-1, 0, 1, 0],
    },
    files: {
      name: [
        "README.md",
        "index.ts",
        "App.tsx",
        "Button.tsx",
        "guide.md",
        "pnpm-lock.yaml",
        "logo.png",
      ],
      dir: [0, 1, 1, 2, 3, 0, 3],
      size: [1200, 800, 2400, 600, 3000, 90000, 5000],
      lang: [0, 2, 1, 1, 0, 3, -1],
      blob: [
        "0123456789ab",
        "123456789abc",
        "23456789abcd",
        "3456789abcde",
        "456789abcdef",
        "56789abcdef0",
        "6789abcdef01",
      ],
      flags: [0, 0, 0, 0, 0, FileFlag.Noise, FileFlag.Binary],
    },
  };
}
