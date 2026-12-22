// @vitest-environment node

import { describe, expect, it } from "vitest";
import {
  Dictionary,
  englishFor,
  parseCsv,
  parseDictionary,
  parseOldList,
  parseSyllabus,
  plainHeadword,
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
});

describe("parseOldList", () => {
  it("reads the level, word and pinyin", () => {
    const tsv = `Level\tNo\tChinese\tPinyin\tEnglish
1\t1\t我\twǒ\tI, me
2\t24\t因为……所以……\tyīnwèi…suǒyǐ…\tbecause…so…
`;
    expect(parseOldList(tsv)).toEqual([
      { level: 1, chinese: "我", pinyin: "wǒ" },
      { level: 2, chinese: "因为……所以……", pinyin: "yīnwèi…suǒyǐ…" },
    ]);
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

describe("plainHeadword", () => {
  it.each([
    ["这 (这儿)", "这"],
    ["花（名词）", "花"],
    ["因为……所以……", "因为……所以……"],
    ["爱好", "爱好"],
  ])("%s is %s", (word, plain) => {
    expect(plainHeadword(word)).toBe(plain);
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
    ["a word with a note", "长（动词）", "zhǎng", "to grow"],
    ["nothing for an unknown word", "猫", "māo", ""],
  ])("gives %s", (_name, chinese, pinyin, expected) => {
    expect(englishFor(chinese, pinyin, dictionary)).toBe(expected);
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
  it("numbers the words within each level and adds the English", () => {
    const tsv = toTsv(
      [
        { level: 1, chinese: "爱", pinyin: "ài" },
        { level: 1, chinese: "猫", pinyin: "māo" },
        { level: 2, chinese: "行", pinyin: "háng" },
      ],
      dictionary,
    );
    expect(tsv).toBe(`Level\tNo\tChinese\tPinyin\tEnglish
1\t1\t爱\tài\tto love; to like; affection; to tend to
1\t2\t猫\tmāo\t
2\t1\t行\tháng\trow; line
`);
  });
});
