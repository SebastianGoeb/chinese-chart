import { afterEach, describe, expect, it, vi } from "vitest";
import { stubFetch } from "../test/fetch";
import {
  bucketWordsByFrequency,
  getWordFrequencies,
  parseWordFrequenciesTsv,
} from "./word-frequencies";

afterEach(() => vi.unstubAllGlobals());

describe("getWordFrequencies", () => {
  it("loads the dataset's file", async () => {
    stubFetch({ "/chinese-chart/word-frequencies/subtlex.tsv": "的\t7" });
    expect(await getWordFrequencies("subtlex")).toEqual([
      { word: "的", frequency: 7 },
    ]);
  });
});

describe("parseWordFrequenciesTsv", () => {
  it("should parse word and numeric frequency, ignoring extra columns", () => {
    const tsv = `的\t1682530\t50155.13
我\t1682285\t50147.83`;
    expect(parseWordFrequenciesTsv(tsv)).toEqual([
      { word: "的", frequency: 1682530 },
      { word: "我", frequency: 1682285 },
    ]);
  });

  it("should trim whitespace around words", () => {
    expect(parseWordFrequenciesTsv(" 你 \t5")).toEqual([
      { word: "你", frequency: 5 },
    ]);
  });
});

describe("bucketWordsByFrequency", () => {
  const wfs = ["a", "b", "c", "d", "e"].map((word, i) => ({
    word,
    frequency: 100 - i,
  }));

  it("should split words into consecutive buckets", () => {
    expect(bucketWordsByFrequency(wfs, [2, 4])).toEqual([
      { frequency: 2, words: ["a", "b"] },
      { frequency: 4, words: ["c", "d"] },
    ]);
  });

  it("should clamp buckets that exceed the word count", () => {
    expect(bucketWordsByFrequency(wfs, [3, 10])).toEqual([
      { frequency: 3, words: ["a", "b", "c"] },
      { frequency: 10, words: ["d", "e"] },
    ]);
  });

  it("should return empty buckets once words run out", () => {
    expect(bucketWordsByFrequency(wfs, [5, 8])[1].words).toEqual([]);
  });
});
