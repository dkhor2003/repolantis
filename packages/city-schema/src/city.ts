import { z } from "zod";

// Yes/no facts about a file, packed into one number per file ("bit flags").
// Each flag is a different power of two, so they never overlap:
//    Noise | Binary  ->  0b00011 (3)
export const FileFlag = {
  Noise: 1 << 0, // Lockfiles, minified bundles, vendored code: hidden by default
  Binary: 1 << 1, // Images, fonts, archives, and other non-text files
  Submodule: 1 << 2, // A pointer to another repository
  Symlink: 1 << 3, // A symbolic link to another path
  Executable: 1 << 4, // A file with the executable bit set (e.g., script)
} as const;

// True when "flag" is switched on in "flags"
export function hasFlag(flags: number, flag: number): boolean {
  return (flags & flag) !== 0;
}

export const CitySourceSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("github"),
    owner: z.string(),
    repo: z.string(),
    ref: z.string(), // branch, tag, or SHA
    commit: z.string(), // full commit SHA that 'ref' pointed at when the city is built
  }),
  z.object({
    kind: z.literal("local"),
    name: z.string(),
    commit: z.string().optional(),
  }),
]);

export type CitySource = z.infer<typeof CitySourceSchema>;

/**
 * V1 City file format
 *
 * Files and directories are stored as columns.
 *
 * Directory 0 is always the root, and a directory's parent always has
 * a smaller number than the directory itself.
 */
const CityShape = z.object({
  v: z.literal(1),
  source: CitySourceSchema,
  generatedAt: z.iso.datetime(),
  truncated: z.boolean(), // True when GitHub return only part of a very large tree
  // Languages, biggest first.
  langs: z.array(
    z.object({
      name: z.string(),
      color: z.string().regex(/^#[0-9a-f]{6}$/i),
    }),
  ),
  dirs: z.object({
    name: z.array(z.string()),
    parent: z.array(z.int().min(-1)),
  }),
  files: z.object({
    name: z.array(z.string()),
    dir: z.array(z.int().nonnegative()),
    size: z.array(z.int().nonnegative()),
    lang: z.array(z.int().min(-1)),
    // First 12 characters of the file's git blob SHA
    blob: z.array(z.string().regex(/^[0-9a-f]{12}$/)),
    flags: z.array(z.int().nonnegative()),
  }),
});

// The schema plus the rules that involve more than one field
export const CitySchema = CityShape.superRefine((city, ctx) => {
  const fileCount = city.files.name.length;
  for (const column of ["dir", "size", "lang", "blob", "flags"] as const) {
    if (city.files[column].length !== fileCount) {
      ctx.addIssue({
        code: "custom",
        message: `files.${column} has ${city.files[column].length} entries, expected ${fileCount}`,
        path: ["files", column],
      });
    }
  }

  const dirCount = city.dirs.name.length;
  if (city.dirs.parent.length !== dirCount) {
    ctx.addIssue({
      code: "custom",
      message: "dirs columns differ in length",
      path: ["dirs"],
    });
  }
  if (city.dirs.parent[0] !== -1) {
    ctx.addIssue({
      code: "custom",
      message: "dir 0 must be the root",
      path: ["dirs", "parent", 0],
    });
  }

  // Parents come first, so walking up from any directory always reaches the root
  const badParent = city.dirs.parent.findIndex(
    (parent, index) => index > 0 && (parent < 0 || parent >= index),
  );
  if (badParent !== -1) {
    ctx.addIssue({
      code: "custom",
      message: "a directory's parent must come before it",
      path: ["dirs", "parent", badParent],
    });
  }

  const badDir = city.files.dir.findIndex((dir) => dir >= dirCount);
  if (badDir !== -1) {
    ctx.addIssue({
      code: "custom",
      message: "unknown directory",
      path: ["files", "dir", badDir],
    });
  }

  const badLang = city.files.lang.findIndex((lang) => lang >= city.langs.length);
  if (badLang !== -1) {
    ctx.addIssue({
      code: "custom",
      message: "unknown language",
      path: ["files", "lang", badLang],
    });
  }
});

export type City = z.infer<typeof CitySchema>;
