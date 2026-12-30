import { type City, FileFlag, hasFlag } from "./city";

export type LanguageShare = {
  name: string;
  color: string;
  bytes: number;
  share: number; // Between 0 and 1: this language's part of all the code recognized
};

export type CitySummary = {
  files: number;
  noiseFiles: number;
  dirs: number;
  bytes: number;
  languages: LanguageShare[];
};

const OTHER_COLOR = "#8b949e";

// Totals for a summary panel. Noise files aare counted apart and left out of the rest
export function summarizeCity(city: City, topLanguages = 5): CitySummary {
  let files = 0;
  let noiseFiles = 0;
  let bytes = 0;
  const bytesByLang = new Map<number, number>();

  city.files.flags.forEach((flags, file) => {
    if (hasFlag(flags, FileFlag.Noise)) {
      noiseFiles += 1;
      return;
    }
    const size = city.files.size[file] ?? 0;
    const lang = city.files.lang[file] ?? -1;
    files += 1;
    bytes += size;
    if (lang !== -1) bytesByLang.set(lang, (bytesByLang.get(lang) ?? 0) + size);
  });

  const known = [...bytesByLang.values()].reduce((sum, value) => sum + value, 0);
  const ranked = [...bytesByLang.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([lang, langBytes]): LanguageShare => {
      const info = city.langs[lang];
      return {
        name: info?.name ?? "Unknown",
        color: info?.color ?? OTHER_COLOR,
        bytes: langBytes,
        share: known === 0 ? 0 : langBytes / known,
      };
    });

  const languages = ranked.slice(0, topLanguages);
  const rest = ranked.slice(topLanguages);
  if (rest.length > 0) {
    const restBytes = rest.reduce((sum, language) => sum + language.bytes, 0);
    languages.push({
      name: "Other",
      color: OTHER_COLOR,
      bytes: restBytes,
      share: restBytes / known,
    });
  }

  return {
    files,
    noiseFiles,
    dirs: city.dirs.name.length - 1,
    bytes,
    languages,
  };
}
