export interface HskWord {
  level: number;
  no: number;
  chinese: string;
  /**
   * Tells apart words that share a headword (a measure word and a verb, say),
   * such as "hái" or "measure word"; empty for a headword that is unique.
   */
  sense: string;
  /** How the word is known: the headword, then `-` and the sense if any. */
  key: string;
  pinyin: string;
  english: string;
}

export interface HskLevel {
  level: number;
  words: HskWord[];
}

export enum Revision {
  OLD,
  NEW,
}

/** The levels the HSK lists have; the new list's levels 7 to 9 are one band. */
export const advancedLevel = 7;

/** What a level is called: "3", or "7–9" for the advanced band. */
export function levelName(level: number): string {
  return level === advancedLevel ? "7–9" : String(level);
}

/** What the lists are called: the old one is HSK 2.0, the new one HSK 3.0. */
export const revisionNames: Record<Revision, string> = {
  [Revision.OLD]: "HSK 2.0",
  [Revision.NEW]: "HSK 3.0",
};

export async function getWordsTsv(revision: Revision): Promise<HskWord[]> {
  const prefix = revision === Revision.NEW ? "new" : "old";
  const res = await fetch(`/chinese-chart/${prefix}_hsk.tsv`);
  return wordsTsvToJson(await res.text());
}

export function wordsTsvToJson(wordsTsv: string): HskWord[] {
  const dataLines = wordsTsv
    .split("\n")
    .slice(1)
    .filter((line) => line !== "");
  return dataLines.map((line) => {
    const [level, no, chinese, sense, pinyin, english] = line.split("\t");
    return {
      level: Number(level),
      no: Number(no),
      chinese,
      sense,
      key: sense === "" ? chinese : `${chinese}-${sense}`,
      pinyin,
      english,
    };
  });
}

export function groupWordsByLevel(words: HskWord[]): HskLevel[] {
  const levels = new Map<number, HskWord[]>();

  for (const word of words) {
    if (!levels.has(word.level)) {
      levels.set(word.level, []);
    }

    levels.get(word.level)?.push(word);
  }

  return Array.from(levels.entries()).map(([level, words]) => ({
    level,
    words,
  }));
}
