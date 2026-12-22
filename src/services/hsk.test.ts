import { afterEach, describe, expect, it, vi } from "vitest";
import { stubFetch } from "../test/fetch";
import {
  Revision,
  getWordsTsv,
  groupWordsByLevel,
  levelName,
  revisionNames,
  wordsTsvToJson,
} from "./hsk";

afterEach(() => vi.unstubAllGlobals());

describe("getWordsTsv", () => {
  const header = "Level\tNo\tChinese\tSense\tPinyin\tEnglish";
  const files = {
    "/chinese-chart/new_hsk.tsv": `${header}\n1\t1\t新\t\txīn\tnew`,
    "/chinese-chart/old_hsk.tsv": `${header}\n1\t1\t旧\t\tjiù\told`,
  };

  it.each([
    [Revision.NEW, "新"],
    [Revision.OLD, "旧"],
  ])("loads the list of revision %s", async (revision, chinese) => {
    stubFetch(files);
    expect((await getWordsTsv(revision))[0].chinese).toBe(chinese);
  });
});

describe("levelName", () => {
  it.each([
    [1, "1"],
    [6, "6"],
    [7, "7–9"],
  ])("calls level %s %s", (level, name) => {
    expect(levelName(level)).toBe(name);
  });
});

describe("revisionNames", () => {
  it("calls the old list HSK 2.0 and the new one HSK 3.0", () => {
    expect(revisionNames).toEqual({
      [Revision.OLD]: "HSK 2.0",
      [Revision.NEW]: "HSK 3.0",
    });
  });
});

describe("wordsTsvToJson", () => {
  it("should skip the header and parse rows", () => {
    const tsv = `Level\tNo\tChinese\tSense\tPinyin\tEnglish
1\t1\t爱\t\tài\tlove`;
    expect(wordsTsvToJson(tsv)).toEqual([
      {
        level: 1,
        no: 1,
        chinese: "爱",
        sense: "",
        key: "爱",
        pinyin: "ài",
        english: "love",
      },
    ]);
  });

  it("should know a word with a sense by its headword and sense", () => {
    const tsv = `header
1\t1\t点\tmeasure word\tdiǎn\tpoint
2\t1\t点\tverb\tdiǎn\tto order`;
    expect(wordsTsvToJson(tsv).map((w) => [w.chinese, w.sense, w.key])).toEqual(
      [
        ["点", "measure word", "点-measure word"],
        ["点", "verb", "点-verb"],
      ],
    );
  });

  it("should convert level and no to numbers", () => {
    const tsv = `header
3\t42\t好\t\thǎo\tgood`;
    const [word] = wordsTsvToJson(tsv);
    expect(word.level).toBe(3);
    expect(word.no).toBe(42);
  });

  it("should ignore blank lines, such as the one a file ends with", () => {
    const tsv = `Level\tNo\tChinese\tSense\tPinyin\tEnglish
1\t1\t爱\t\tài\tlove

`;
    expect(wordsTsvToJson(tsv)).toHaveLength(1);
  });

  it("should return an empty list for header-only input", () => {
    expect(
      wordsTsvToJson("Level\tNo\tChinese\tSense\tPinyin\tEnglish"),
    ).toEqual([]);
  });
});

describe("groupWordsByLevel", () => {
  const word = (level: number, no: number) => ({
    level,
    no,
    chinese: "x",
    sense: "",
    key: "x",
    pinyin: "x",
    english: "x",
  });

  it("should group words by level, preserving order", () => {
    const words = [word(1, 1), word(2, 1), word(1, 2)];
    expect(groupWordsByLevel(words)).toEqual([
      { level: 1, words: [word(1, 1), word(1, 2)] },
      { level: 2, words: [word(2, 1)] },
    ]);
  });

  it("should return an empty list for no words", () => {
    expect(groupWordsByLevel([])).toEqual([]);
  });
});
