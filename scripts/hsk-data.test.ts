// @vitest-environment node

import { describe, expect, it } from "vitest";
import {
  alignSenses,
  assertUniqueKeys,
  assignSenses,
  Dictionary,
  englishFor,
  parseCsv,
  parseDictionary,
  parseOldWords,
  parseSyllabus,
  SourceWord,
  toTsv,
} from "./hsk-data.ts";

const dictionary: Dictionary = new Map([
  [
    "爱",
    [
      {
        pinyin: ["ài"],
        meanings: ["to love", "to like", "affection", "to tend to"],
      },
    ],
  ],
  [
    "行",
    [
      { pinyin: ["xíng"], meanings: ["to walk", "OK"] },
      { pinyin: ["háng"], meanings: ["row", "line"] },
    ],
  ],
  ["长", [{ pinyin: ["zhǎng"], meanings: ["to grow"] }]],
]);

describe("parseCsv", () => {
  it.each([
    [
      "plain fields",
      "a,b\nc,d",
      [
        ["a", "b"],
        ["c", "d"],
      ],
    ],
    ["a final newline", "a,b\n", [["a", "b"]]],
    [
      "windows line ends",
      "a,b\r\nc,d\r\n",
      [
        ["a", "b"],
        ["c", "d"],
      ],
    ],
    ["quoted commas", 'a,"b,c"\n', [["a", "b,c"]]],
    ["quoted quotes", 'a,"say ""hi"""\n', [["a", 'say "hi"']]],
    ["quoted line breaks", 'a,"b\nc"\n', [["a", "b\nc"]]],
    ["empty fields", "a,,c\n", [["a", "", "c"]]],
  ])("reads %s", (_name, text, expected) => {
    expect(parseCsv(text)).toEqual(expected);
  });
});

describe("parseSyllabus", () => {
  const csv = `No.,级别,词语,拼音,词性
1,一级,爱,ài,动
2,一级（三级）,点1,diǎn,量
3,三级,点2,diǎn,动
4,四级（七-九级）,生2,shēng,动
5,七-九级,阿拉伯语,Ālābóyǔ,名
`;

  it("keeps the first level of a word and counts 7-9 as level 7", () => {
    expect(parseSyllabus(csv).map((w) => w.level)).toEqual([1, 1, 3, 4, 7]);
  });

  it("drops the numbering of homographs but keeps the rows", () => {
    expect(parseSyllabus(csv).map((w) => w.chinese)).toEqual([
      "爱",
      "点",
      "点",
      "生",
      "阿拉伯语",
    ]);
  });

  it("keeps the pinyin as written", () => {
    expect(parseSyllabus(csv)[4].pinyin).toBe("Ālābóyǔ");
  });

  it("refuses a level it does not know", () => {
    expect(() => parseSyllabus("No.,级别,词语,拼音\n1,十级,爱,ài")).toThrow(
      'Unknown level "十级" for 爱',
    );
  });

  it("skips short rows such as a blank line", () => {
    expect(parseSyllabus("No.,级别,词语,拼音\n\n")).toEqual([]);
  });

  it("gives the first part of speech in English, or none", () => {
    const withPos = `No.,级别,词语,拼音,词性
1,一级,爱,ài,动
2,一级,个,gè,量
3,一级,好,hǎo,"形、（副）"
4,一级,们,men,后缀
5,一级,哎,āi,
6,一级,吗,ma
`;
    expect(parseSyllabus(withPos).map((w) => w.pos)).toEqual([
      "verb",
      "measure word",
      "adjective",
      "suffix",
      "",
      "",
    ]);
  });

  it("refuses a part of speech it does not know", () => {
    expect(() =>
      parseSyllabus("No.,级别,词语,拼音,词性\n1,一级,爱,ài,龙"),
    ).toThrow('Unknown part of speech "龙" for 爱');
  });
});

describe("parseOldWords", () => {
  it("reads the level, word and pinyin", () => {
    const tsv = `Level\tChinese\tPinyin
1\t我\twǒ
2\t因为……所以……\tyīnwèi…suǒyǐ…
`;
    expect(parseOldWords(tsv)).toEqual([
      { level: 1, chinese: "我", pinyin: "wǒ", pos: "" },
      { level: 2, chinese: "因为……所以……", pinyin: "yīnwèi…suǒyǐ…", pos: "" },
    ]);
  });

  it("moves a part of speech out of the headword and drops other notes", () => {
    const tsv = `Level\tChinese\tPinyin
3\t花（动词）\thuā
3\t只（量词）\tzhī
4\t得（助动词）\tděi
4\t等 （动）\tděng
1\t这 (这儿)\tzhè
`;
    expect(parseOldWords(tsv).map((w) => [w.chinese, w.pos])).toEqual([
      ["花", "verb"],
      ["只", "measure word"],
      ["得", "auxiliary verb"],
      ["等", "verb"],
      ["这", ""],
    ]);
  });

  it("skips blank lines", () => {
    expect(parseOldWords("Level\tChinese\tPinyin\n\n")).toEqual([]);
  });
});

const word = (
  chinese: string,
  pinyin: string,
  pos = "",
  level = 1,
): SourceWord => ({ level, chinese, pinyin, pos });

describe("assignSenses", () => {
  it.each([
    ["nothing for a headword that is unique", [word("爱", "ài", "verb")], [""]],
    [
      "the pinyin when it tells the rows apart",
      [word("还", "hái", "adverb"), word("还", "huán", "verb")],
      ["hái", "huán"],
    ],
    [
      "the part of speech when the pinyin is the same",
      [word("点", "diǎn", "measure word"), word("点", "diǎn", "verb")],
      ["measure word", "verb"],
    ],
    [
      "both when neither alone is enough",
      [
        word("为", "wéi", "verb"),
        word("为", "wéi", "particle"),
        word("为", "wèi", "verb"),
        word("为", "wèi", "preposition"),
      ],
      ["wéi, verb", "wéi, particle", "wèi, verb", "wèi, preposition"],
    ],
    [
      "numbers when nothing tells them apart",
      [word("称", "chēng", "verb"), word("称", "chēng", "verb")],
      ["1", "2"],
    ],
    [
      "numbers when a part of speech is missing",
      [word("对", "duì"), word("对", "duì", "verb")],
      ["1", "2"],
    ],
  ])("gives %s", (_name, words, expected) => {
    expect(assignSenses(words).map((w) => w.sense)).toEqual(expected);
  });

  it("keeps the words and their order, and tells headwords apart separately", () => {
    const result = assignSenses([
      word("还", "hái", "adverb", 2),
      word("爱", "ài", "verb"),
      word("还", "huán", "verb", 3),
    ]);
    expect(result).toEqual([
      { level: 2, chinese: "还", pinyin: "hái", pos: "adverb", sense: "hái" },
      { level: 1, chinese: "爱", pinyin: "ài", pos: "verb", sense: "" },
      { level: 3, chinese: "还", pinyin: "huán", pos: "verb", sense: "huán" },
    ]);
  });
});

describe("alignSenses", () => {
  const master = assignSenses([
    word("还", "hái", "adverb"),
    word("还", "huán", "verb"),
    word("花", "huā", "verb"),
    word("花", "huā", "noun"),
    word("对", "duì", "adjective"),
    word("爱", "ài", "verb"),
  ]);
  const senses = (words: SourceWord[]) =>
    alignSenses(words, master).map((w) => w.sense);

  it("takes the sense of the word with the same headword and pinyin", () => {
    expect(senses([word("还", "huán"), word("还", "hái")])).toEqual([
      "huán",
      "hái",
    ]);
  });

  it("prefers the word with the same part of speech", () => {
    expect(
      senses([word("花", "huā", "noun"), word("花", "huā", "verb")]),
    ).toEqual(["noun", "verb"]);
  });

  it("lets a word that names its part of speech choose first", () => {
    const etc = assignSenses([
      word("等", "děng", "verb"),
      word("等", "děng", "particle"),
    ]);
    expect(
      alignSenses([word("等", "děng"), word("等", "děng", "verb")], etc).map(
        (w) => w.sense,
      ),
    ).toEqual(["particle", "verb"]);
  });

  it("matches the pinyin when the part of speech differs", () => {
    expect(senses([word("花", "huā", "adverb")])).toEqual(["verb"]);
  });

  it("gives no sense to a word the other list does not split", () => {
    expect(senses([word("爱", "ài")])).toEqual([""]);
  });

  it("numbers a word that cannot claim a sense of its own", () => {
    expect(senses([word("对", "duì"), word("对", "duì")])).toEqual(["", "2"]);
  });

  it("numbers a repeated word the other list does not have", () => {
    expect(senses([word("猫", "māo"), word("猫", "māo")])).toEqual(["1", "2"]);
  });

  it("leaves a word with no match and no repeat without a sense", () => {
    expect(senses([word("猫", "māo"), word("还", "xxx")])).toEqual(["", ""]);
  });
});

describe("assertUniqueKeys", () => {
  it("accepts words that differ by headword or sense", () => {
    expect(() =>
      assertUniqueKeys([
        { ...word("点", "diǎn"), sense: "verb" },
        { ...word("点", "diǎn"), sense: "measure word" },
        { ...word("爱", "ài"), sense: "" },
      ]),
    ).not.toThrow();
  });

  it("names the word that appears twice", () => {
    expect(() =>
      assertUniqueKeys([
        { ...word("点", "diǎn"), sense: "verb" },
        { ...word("点", "diǎn"), sense: "verb" },
      ]),
    ).toThrow("Two words are called 点-verb");
    expect(() =>
      assertUniqueKeys([
        { ...word("爱", "ài"), sense: "" },
        { ...word("爱", "ài"), sense: "" },
      ]),
    ).toThrow("Two words are called 爱");
  });
});

describe("parseDictionary", () => {
  it("lists every form of a word with its pinyin and meanings", () => {
    const json = JSON.stringify([
      {
        simplified: "行",
        forms: [
          { transcriptions: { pinyin: "xíng" }, meanings: ["OK"] },
          { transcriptions: { pinyin: "háng" }, meanings: ["row"] },
        ],
      },
      {
        simplified: "行",
        forms: [{ transcriptions: { pinyin: "xìng" }, meanings: ["conduct"] }],
      },
    ]);
    expect(parseDictionary(json).get("行")).toEqual([
      { pinyin: ["xíng"], meanings: ["OK"] },
      { pinyin: ["háng"], meanings: ["row"] },
      { pinyin: ["xìng"], meanings: ["conduct"] },
    ]);
  });
});

describe("englishFor", () => {
  it.each([
    [
      "as many meanings as fit",
      "爱",
      "ài",
      "to love; to like; affection; to tend to",
    ],
    ["the entry with the same pinyin", "行", "háng", "row; line"],
    ["pinyin written with spaces and capitals", "行", "Há ng", "row; line"],
    ["the first entry when no pinyin matches", "行", "xìng", "to walk; OK"],
    ["nothing for an unknown word", "猫", "māo", ""],
  ])("gives %s", (_name, chinese, pinyin, expected) => {
    expect(englishFor(chinese, pinyin, dictionary)).toBe(expected);
  });

  it("skips surnames, variants and cross references when the word has more", () => {
    const entries: Dictionary = new Map([
      [
        "乘",
        [
          { pinyin: ["Chéng"], meanings: ["surname Cheng"] },
          { pinyin: ["chéng"], meanings: ["old variant of 乘"] },
          { pinyin: ["chéng"], meanings: ["see 乘法"] },
          { pinyin: ["chéng"], meanings: ["to ride", "to mount"] },
        ],
      ],
      ["姓", [{ pinyin: ["Xìng"], meanings: ["surname Xing"] }]],
      ["体", [{ pinyin: ["tǐ"], meanings: ["variant of 體"] }]],
    ]);
    expect(englishFor("乘", "chéng", entries)).toBe("to ride; to mount");
    expect(englishFor("姓", "xìng", entries)).toBe("surname Xing");
    expect(englishFor("体", "tǐ", entries)).toBe("variant of 體");
  });

  it("keeps the English on one line", () => {
    const messy: Dictionary = new Map([
      ["猫", [{ pinyin: ["māo"], meanings: ["cat\n ", "kitty"] }]],
    ]);
    expect(englishFor("猫", "māo", messy)).toBe("cat; kitty");
  });

  it("splits meanings that hold several senses, and stops before the text gets long", () => {
    const long: Dictionary = new Map([
      [
        "猫",
        [
          {
            pinyin: ["māo"],
            meanings: [
              "small domesticated feline; house cat; pet of many households",
              "a person who is sly; a prowler on rooftops at night; an acrobat",
            ],
          },
        ],
      ],
    ]);
    expect(englishFor("猫", "māo", long)).toBe(
      "small domesticated feline; house cat; pet of many households; a person who is sly",
    );
  });

  it("keeps the first sense even when it alone is too long", () => {
    const wordy: Dictionary = new Map([
      ["猫", [{ pinyin: ["māo"], meanings: ["x".repeat(120), "short"] }]],
    ]);
    expect(englishFor("猫", "māo", wordy)).toBe("x".repeat(120));
  });
});

describe("toTsv", () => {
  it("numbers the words within each level and adds the sense and English", () => {
    const tsv = toTsv(
      [
        { ...word("爱", "ài"), sense: "" },
        { ...word("猫", "māo"), sense: "" },
        { ...word("行", "háng", "noun", 2), sense: "noun" },
      ],
      dictionary,
    );
    expect(tsv).toBe(`Level\tNo\tChinese\tSense\tPinyin\tEnglish
1\t1\t爱\t\tài\tto love; to like; affection; to tend to
1\t2\t猫\t\tmāo\t
2\t1\t行\tnoun\tháng\trow; line
`);
  });
});
