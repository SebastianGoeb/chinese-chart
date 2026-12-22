// Builds the word lists in public/ from the sources named in
// docs/development/data.md. The command line wrapper is build-hsk-data.ts.

/** A word as a source gives it. */
export interface SourceWord {
  level: number;
  chinese: string;
  pinyin: string;
  /** The first part of speech in English ("verb"), or "" when there is none. */
  pos: string;
}

/**
 * A word of a list. A headword that appears more than once is told apart by
 * its `sense`, a short label such as "hái" or "measure word"; it is "" for a
 * headword that appears once. The app knows a word by `chinese-sense`.
 */
export interface Word extends SourceWord {
  sense: string;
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

/** The syllabus's parts of speech, in English. */
const partsOfSpeech: Record<string, string> = {
  动: "verb",
  名: "noun",
  形: "adjective",
  副: "adverb",
  量: "measure word",
  连: "conjunction",
  代: "pronoun",
  介: "preposition",
  助: "particle",
  数: "numeral",
  数量: "numeral-measure word",
  后缀: "suffix",
  前缀: "prefix",
  叹: "interjection",
  拟声: "onomatopoeia",
};

/** What the old list's notes say when they give a part of speech. */
const noteParts: Record<string, string> = {
  动词: "verb",
  动: "verb",
  名词: "noun",
  量词: "measure word",
  副词: "adverb",
  助动词: "auxiliary verb",
  叹词: "interjection",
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
 * homographs are numbered in the syllabus (两1, 两2); the numbers are dropped
 * because `assignSenses` tells the rows apart.
 */
export function parseSyllabus(csv: string): SourceWord[] {
  return parseCsv(csv)
    .slice(1)
    .filter((row) => row.length >= 4)
    .map(([, level, chinese, pinyin, pos = ""]) => {
      const first = level.match(/(七-九|[一二三四五六七])级/);
      if (!first) {
        throw new Error(`Unknown level "${level}" for ${chinese}`);
      }
      const abbreviation = pos
        .replace(/[（）()]/g, "")
        .split("、")[0]
        .trim();
      if (abbreviation !== "" && !(abbreviation in partsOfSpeech)) {
        throw new Error(
          `Unknown part of speech "${abbreviation}" for ${chinese}`,
        );
      }
      return {
        level: levelNumbers[first[1][0]],
        chinese: chinese.replace(/\d+$/, ""),
        pinyin,
        pos: partsOfSpeech[abbreviation] ?? "",
      };
    });
}

/**
 * The words of the old (HSK 2.0) list in `scripts/hsk-2.0-words.tsv`: level,
 * word and pinyin. Some words carry a note: a part of speech, which is kept,
 * or a variant such as 这 (这儿), which is dropped.
 */
export function parseOldWords(tsv: string): SourceWord[] {
  return tsv
    .split("\n")
    .slice(1)
    .filter((line) => line !== "")
    .map((line) => {
      const [level, written, pinyin] = line.split("\t");
      const noted = written.match(/^(.*?)\s*[(（]([^)）]*)[)）]$/);
      const chinese = noted ? noted[1] : written;
      const note = noted ? noted[2].trim() : "";
      return {
        level: Number(level),
        chinese,
        pinyin,
        pos: noteParts[note] ?? "",
      };
    });
}

/** What can tell the rows of one headword apart, best first. */
const tellers: ((word: SourceWord) => string)[] = [
  (word) => word.pinyin,
  (word) => word.pos,
  (word) => (word.pos === "" ? "" : `${word.pinyin}, ${word.pos}`),
];

/** One label per row that tells them apart; their numbers as a last resort. */
function tellApart(rows: SourceWord[]): string[] {
  for (const teller of tellers) {
    const labels = rows.map(teller);
    if (labels.every((l) => l !== "") && new Set(labels).size === rows.length) {
      return labels;
    }
  }
  return rows.map((_, i) => String(i + 1));
}

function groupByHeadword<T extends SourceWord>(words: T[]): Map<string, T[]> {
  const groups = new Map<string, T[]>();
  for (const word of words) {
    groups.set(word.chinese, [...(groups.get(word.chinese) ?? []), word]);
  }
  return groups;
}

/**
 * Gives each row of a headword that appears more than once a sense: its
 * pinyin if that is enough to tell the rows apart, else its part of speech,
 * else both, else its number. Other headwords get no sense.
 */
export function assignSenses(words: SourceWord[]): Word[] {
  const senses = new Map<SourceWord, string>();
  for (const rows of groupByHeadword(words).values()) {
    if (rows.length > 1) {
      tellApart(rows).forEach((label, i) => senses.set(rows[i], label));
    }
  }
  return words.map((word) => ({ ...word, sense: senses.get(word) ?? "" }));
}

/**
 * Gives the words of another list the senses of the master list, so that a
 * word has the same key in both: a word takes the sense of the unclaimed
 * master word with the same headword and pinyin. Words that name a part of
 * speech choose first, and take the one with the same part of speech. A
 * repeated word that finds none is numbered; others get no sense.
 */
export function alignSenses(words: SourceWord[], master: Word[]): Word[] {
  const byHeadword = groupByHeadword(master);
  const matches = new Map<SourceWord, Word>();
  const claimed = new Set<Word>();
  const claim = (word: SourceWord, accept: (m: Word) => boolean) => {
    const match = (byHeadword.get(word.chinese) ?? []).find(
      (m) => !claimed.has(m) && m.pinyin === word.pinyin && accept(m),
    );
    if (match) {
      claimed.add(match);
      matches.set(word, match);
    }
  };
  for (const word of words) {
    if (word.pos !== "") {
      claim(word, (m) => m.pos === word.pos);
    }
  }
  for (const word of words) {
    if (!matches.has(word)) {
      claim(word, () => true);
    }
  }

  const rows = groupByHeadword(words);
  return words.map((word) => {
    const match = matches.get(word);
    if (match) {
      return { ...word, sense: match.sense };
    }
    const group = rows.get(word.chinese) ?? [];
    const nth = group.indexOf(word) + 1;
    return { ...word, sense: group.length > 1 ? String(nth) : "" };
  });
}

/** How the app knows a word: its headword, then its sense if it has one. */
const keyOf = (word: Word) =>
  word.sense === "" ? word.chinese : `${word.chinese}-${word.sense}`;

/** Fails when two words of a list would be known as the same word. */
export function assertUniqueKeys(words: Word[]): void {
  const keys = new Set<string>();
  for (const word of words) {
    const key = keyOf(word);
    if (keys.has(key)) {
      throw new Error(`Two words are called ${key}`);
    }
    keys.add(key);
  }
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

/** An entry that points elsewhere instead of saying what the word means. */
const isMinor = (entry: Entry) =>
  /^\p{Lu}/u.test(entry.pinyin[0]) ||
  /^(surname|(old )?variant of|see) /i.test(entry.meanings[0] ?? "");

const squash = (pinyin: string) => pinyin.toLowerCase().replace(/[\s'·]/g, "");

/** Long enough to be useful, short enough to fit the word's panel. */
const maxLength = 90;

/**
 * The English for a word: the first meanings of the dictionary entry with the
 * same pinyin, or else of the first entry, as many as fit in `maxLength`
 * (always at least the first). Entries that only name a surname, a variant or
 * another word are used only when there is no other. Empty when the
 * dictionary does not have the word.
 */
export function englishFor(
  chinese: string,
  pinyin: string,
  dictionary: Dictionary,
): string {
  const entries = dictionary.get(chinese) ?? [];
  const samePinyin = entries.filter((e) =>
    e.pinyin.some((p) => squash(p) === squash(pinyin)),
  );
  const candidates = samePinyin.length > 0 ? samePinyin : entries;
  const entry = candidates.find((e) => !isMinor(e)) ?? candidates[0];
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
    return [
      word.level,
      no,
      word.chinese,
      word.sense,
      word.pinyin,
      english,
    ].join("\t");
  });
  return ["Level\tNo\tChinese\tSense\tPinyin\tEnglish", ...lines, ""].join(
    "\n",
  );
}
