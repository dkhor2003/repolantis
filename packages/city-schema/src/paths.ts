import type { City } from "./city";

// Return the directory path. "" for root.
export function dirPath(city: City, dir: number): string {
  const names: string[] = [];
  let current = dir;

  while (current > 0) {
    names.push(city.dirs.name[current] ?? "?");
    current = city.dirs.parent[current] ?? 0;
  }

  return names.reverse().join("/");
}

// Return the file path.
export function filePath(city: City, file: number): string {
  const name = city.files.name[file] ?? "?";
  const dir = dirPath(city, city.files.dir[file] ?? 0);
  return dir === "" ? name : `${dir}/${name}`;
}
