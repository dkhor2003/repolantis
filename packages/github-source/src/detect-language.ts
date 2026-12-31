import { EXTENSION_LANGUAGES, FILENAME_LANGUAGES, LANGUAGE_COLORS } from "./languages.generated";

const byExtension = new Map(Object.entries(EXTENSION_LANGUAGES))
const byFilename = new Map(Object.entries(FILENAME_LANGUAGES))
const colors = new Map(Object.entries(LANGUAGE_COLORS))

// GitHub's gray for languages that have no color of their own
export const UNKNOWN_COLOR = "#8b949e"

// The Linguist language for a path, e.g. "TypeScript" or undefined
export function detectLanguage(path: string): string | undefined {
    const name = path.slice(path.lastIndexOf("/") + 1)
    const exact = byFilename.get(name)
    if (exact !== undefined) return exact

    const dot = name.lastIndexOf(".")
    if (dot <= 0) return undefined // no extension, or a dotfile such as .env
    return byExtension.get(name.slice(dot + 1).toLowerCase())
}

export function languageColor(language: string): string {
    return colors.get(language) ?? UNKNOWN_COLOR
}