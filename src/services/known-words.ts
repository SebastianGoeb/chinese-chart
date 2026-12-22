import { HskWord } from "./hsk";

/** The Chinese words the user knows. Words are shared by both HSK lists. */
export type KnownWords = Set<string>;

/** How a new set of words is combined with the ones already known. */
export enum Combine {
  MERGE,
  REPLACE,
}

const format = "chinese-chart-known-words";

/** The text saved in the browser and in exported backups: the same file. */
export function serializeKnownWords(words: KnownWords): string {
  return JSON.stringify({ format, version: 1, words: [...words].sort() });
}

/** The words in a saved or exported file, or undefined if it isn't one. */
export function parseKnownWords(text: string): KnownWords | undefined {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return undefined;
  }
  const file = data as { format?: unknown; words?: unknown } | null;
  if (
    file?.format !== format ||
    !Array.isArray(file.words) ||
    !file.words.every((word) => typeof word === "string")
  ) {
    return undefined;
  }
  return new Set(file.words);
}

/** Every word of HSK levels 1 to `level`. Level 0 is no words at all. */
export function wordsUpToLevel(words: HskWord[], level: number): KnownWords {
  return new Set(
    words.filter((word) => word.level <= level).map((word) => word.chinese),
  );
}

export function combineKnownWords(
  current: KnownWords,
  added: KnownWords,
  how: Combine,
): KnownWords {
  return how === Combine.MERGE ? new Set([...current, ...added]) : added;
}
