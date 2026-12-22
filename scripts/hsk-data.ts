// Builds the word lists in public/ from the sources named in
// docs/development/data.md. The command line wrapper is build-hsk-data.ts.

export interface Word {
  level: number;
  chinese: string;
  pinyin: string;
}

/** What a dictionary entry offers for one word. */
export interface Entry {
  pinyin: string[];
  meanings: string[];
}

/** Dictionary entries by simplified headword; a word can have several. */
export type Dictionary = Map<string, Entry[]>;

/** The 7-9 band is one list in the syllabus; the app calls it level 7. */
const levelNumbers: Record<string, number> = {
  一: 1,
  二: 2,
  三: 3,
  四: 4,
  五: 5,
  六: 6,
  七: 7,
};

/** Rows of a CSV file, handling quoted fields. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (c === '"') {
        quoted = false;
      } else {
        field += c;
      }
    } else if (c === '"') {
      quoted = true;
    } else if (c === ",") {
      row.push(field);
      field = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") {
        i++;
      }
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += c;
    }
  }
  if (field !== "" || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

/**
 * The words of the HSK 2025 syllabus (ofou/hsk `词汇.csv`: number, level,
 * word, pinyin, part of speech), in the syllabus's order. A word that is also
 * taught at a later level for another meaning counts at its first level, and
 * homographs are numbered in the syllabus (两1, 两2), which the app doesn't show.
 */
export function parseSyllabus(csv: string): Word[] {
  return parseCsv(csv)
    .slice(1)
    .filter((row) => row.length >= 4)
    .map(([, level, chinese, pinyin]) => {
      const first = level.match(/(七-九|[一二三四五六七])级/);
      if (!first) {
        throw new Error(`Unknown level "${level}" for ${chinese}`);
      }
      return {
        level: levelNumbers[first[1][0]],
        chinese: chinese.replace(/\d+$/, ""),
        pinyin,
      };
    });
}

/** The words of the old (HSK 2.0) list in public/old_hsk.tsv. */
export function parseOldList(tsv: string): Word[] {
  return tsv
    .split("\n")
    .slice(1)
    .filter((line) => line !== "")
    .map((line) => {
      const [level, , chinese, pinyin] = line.split("\t");
      return { level: Number(level), chinese, pinyin };
    });
}

/**
 * The dictionary (drkameleon/complete-hsk-vocabulary `complete.json`) by
 * headword. Its meanings come from CC-CEDICT.
 */
export function parseDictionary(json: string): Dictionary {
  const dictionary: Dictionary = new Map();
  for (const entry of JSON.parse(json) as {
    simplified: string;
    forms: {
      transcriptions: { pinyin: string };
      meanings: string[];
    }[];
  }[]) {
    const entries = dictionary.get(entry.simplified) ?? [];
    for (const form of entry.forms) {
      entries.push({
        pinyin: [form.transcriptions.pinyin],
        meanings: form.meanings,
      });
    }
    dictionary.set(entry.simplified, entries);
  }
  return dictionary;
}

const squash = (pinyin: string) => pinyin.toLowerCase().replace(/[\s'·]/g, "");

/** The word without the notes the old list adds: 这 (这儿), 花（名词）. */
export function plainHeadword(chinese: string): string {
  return chinese.replace(/\s*[(（][^)）]*[)）]\s*/g, "");
}

/** Long enough to be useful, short enough to fit the word's panel. */
const maxLength = 90;

/**
 * The English for a word: the first meanings of the dictionary entry with the
 * same pinyin, or else of the first entry, as many as fit in `maxLength`
 * (always at least the first). Empty when the dictionary does not have the word.
 */
export function englishFor(
  chinese: string,
  pinyin: string,
  dictionary: Dictionary,
): string {
  const entries = dictionary.get(plainHeadword(chinese)) ?? [];
  const entry =
    entries.find((e) => e.pinyin.some((p) => squash(p) === squash(pinyin))) ??
    entries[0];
  const senses = (entry?.meanings ?? [])
    .flatMap((meaning) => meaning.split(";"))
    .map((sense) => sense.replace(/\s+/g, " ").trim())
    .filter((sense) => sense !== "");
  const kept: string[] = [];
  for (const sense of senses) {
    if (kept.length > 0 && [...kept, sense].join("; ").length > maxLength) {
      break;
    }
    kept.push(sense);
  }
  return kept.join("; ");
}

/** The TSV the app reads: levels, numbering within each level, English. */
export function toTsv(words: Word[], dictionary: Dictionary): string {
  const counts = new Map<number, number>();
  const lines = words.map((word) => {
    const no = (counts.get(word.level) ?? 0) + 1;
    counts.set(word.level, no);
    const english = englishFor(word.chinese, word.pinyin, dictionary);
    return [word.level, no, word.chinese, word.pinyin, english].join("\t");
  });
  return ["Level\tNo\tChinese\tPinyin\tEnglish", ...lines, ""].join("\n");
}
