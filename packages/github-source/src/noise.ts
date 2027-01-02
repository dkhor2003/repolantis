// noise files in a repo that don't tell much about the code

const NOISE_FILENAMES = new Set([
  "package-lock.json",
  "npm-shrinkwrap.json",
  "pnpm-lock.yaml",
  "bun.lockb",
  "go.sum",
  "packages.lock.json",
]);

const NOISE_SUFFIXES = [".lock", ".min.js", ".min.css", ".map"];

const NOISE_DIRECTORIES = new Set([
  "node_modules",
  "vendor",
  "third_party",
  "bower_components",
  "__pycache__",
  ".yarn",
  "dist",
]);

// True for lockfiles, minified bundles, and anything inside a vendored folder
export function isNoise(path: string): boolean {
  const segments = path.split("/");
  const name = segments.at(-1) ?? "";
  if (NOISE_FILENAMES.has(name)) return true;
  if (NOISE_SUFFIXES.some((suffix) => name.endsWith(suffix))) return true;
  return segments.slice(0, -1).some((folder) => NOISE_DIRECTORIES.has(folder));
}

const BINARY_EXTENSIONS = new Set(
  (
    "png jpg jpeg gif webp avif ico bmp tif tiff psd " +
    "mp3 wav ogg flac mp4 webm mov avi mkv " +
    "woff woff2 ttf otf eot " +
    "zip gz tgz bz2 xz 7z rar tar jar war " +
    "exe dll so dylib a o class pyc wasm bin dat " +
    "pdf glb fbx blend"
  ).split(" "),
);
// True for images, fonts, archives, and compiled files, judged by the extension
export function isBinary(path: string): boolean {
  const name = path.slice(path.lastIndexOf("/") + 1);
  const dot = name.lastIndexOf(".");
  return dot > 0 && BINARY_EXTENSIONS.has(name.slice(dot + 1).toLowerCase());
}
