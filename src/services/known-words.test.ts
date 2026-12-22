import { describe, expect, it } from "vitest";
import { HskWord } from "./hsk";
import {
  Combine,
  combineKnownWords,
  parseKnownWords,
  serializeKnownWords,
  wordsUpToLevel,
} from "./known-words";

const word = (level: number, chinese: string): HskWord => ({
  level,
  no: 1,
  chinese,
  pinyin: "",
  english: "",
});
const words = [
  word(1, "爱"),
  word(2, "衣服"),
  word(3, "安排"),
  word(3, "爱好"),
];

describe("wordsUpToLevel", () => {
  it.each([
    [0, []],
    [1, ["爱"]],
    [2, ["爱", "衣服"]],
    [3, ["爱", "衣服", "安排", "爱好"]],
    [6, ["爱", "衣服", "安排", "爱好"]],
  ])("level %s knows %j", (level, expected) => {
    expect(wordsUpToLevel(words, level)).toEqual(new Set(expected));
  });
});

describe("combineKnownWords", () => {
  const current = new Set(["爱", "衣服"]);
  const added = new Set(["衣服", "安排"]);

  it("merging keeps what is known and adds the new words", () => {
    expect(combineKnownWords(current, added, Combine.MERGE)).toEqual(
      new Set(["爱", "衣服", "安排"]),
    );
  });

  it("replacing leaves only the new words", () => {
    expect(combineKnownWords(current, added, Combine.REPLACE)).toEqual(added);
  });
});

describe("saved words", () => {
  it("round-trips, in a stable order", () => {
    const text = serializeKnownWords(new Set(["衣服", "爱"]));
    expect(JSON.parse(text)).toEqual({
      format: "chinese-chart-known-words",
      version: 1,
      words: ["爱", "衣服"],
    });
    expect(parseKnownWords(text)).toEqual(new Set(["衣服", "爱"]));
  });

  it.each([
    ["not JSON", "hello"],
    ["JSON null", "null"],
    ["another kind of file", '{"format":"other","words":[]}'],
    ["no word list", '{"format":"chinese-chart-known-words"}'],
    [
      "words that are not text",
      '{"format":"chinese-chart-known-words","words":[1]}',
    ],
  ])("rejects %s", (_name, text) => {
    expect(parseKnownWords(text)).toBeUndefined();
  });
});
