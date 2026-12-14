import { describe, expect, it } from "vitest";
import { groupWordsByLevel, wordsTsvToJson } from "./hsk";

describe("wordsTsvToJson", () => {
  it("should skip the header and parse rows", () => {
    const tsv = "Level\tNo\tChinese\tPinyin\tEnglish\n1\t1\t爱\tài\tlove";
    expect(wordsTsvToJson(tsv)).toEqual([
      { level: 1, no: 1, chinese: "爱", pinyin: "ài", english: "love" },
    ]);
  });

  it("should convert level and no to numbers", () => {
    const tsv = "header\n3\t42\t好\thǎo\tgood";
    const [word] = wordsTsvToJson(tsv);
    expect(word.level).toBe(3);
    expect(word.no).toBe(42);
  });

  it("should return an empty list for header-only input", () => {
    expect(wordsTsvToJson("Level\tNo\tChinese\tPinyin\tEnglish")).toEqual([]);
  });
});

describe("groupWordsByLevel", () => {
  const word = (level: number, no: number) => ({
    level,
    no,
    chinese: "x",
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
