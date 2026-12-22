import { render } from "@solidjs/testing-library";
import { beforeEach, describe, expect, it } from "vitest";
import { HskLevel } from "../../services/hsk";
import { setKnownWords } from "../../state/known";
import { setQuery } from "../../state/search";
import { resetState } from "../../test/reset-state";
import Level from "./Level";

beforeEach(() => {
  resetState();
  setKnownWords(new Set(["爱好"]));
});

const level: HskLevel = {
  level: 3,
  words: [
    { level: 3, no: 1, chinese: "爱好", pinyin: "àihào", english: "hobby" },
    { level: 3, no: 2, chinese: "衣服", pinyin: "yīfu", english: "clothes" },
    { level: 3, no: 3, chinese: "安排", pinyin: "ānpái", english: "arrange" },
    { level: 3, no: 4, chinese: "爱", pinyin: "ài", english: "love" },
  ],
};

describe("Level", () => {
  it("shows how many words are known, with a percentage", () => {
    const { getByRole } = render(() => <Level level={level} />);
    expect(getByRole("heading", { level: 2 })).toHaveTextContent(
      "Level 3 - 1 / 4 -25%",
    );
  });

  it("shows every word when the filter is blank", () => {
    setQuery("  ");
    const { getAllByText } = render(() => <Level level={level} />);
    expect(
      getAllByText(/./, { selector: ".font-kaiti" }).map((e) => e.textContent),
    ).toHaveLength(4);
  });

  it.each([
    ["Chinese", "安", ["安排"]],
    ["English", "hobby", ["爱好"]],
    ["pinyin without accents", "yifu", ["衣服"]],
    ["pinyin with accents", "ǎn", ["安排"]],
    ["upper case", "CLOTHES", ["衣服"]],
    ["nothing", "zzz", []],
  ])("filters by %s (%s)", (_name, query, expected) => {
    setQuery(query);
    const { queryByText } = render(() => <Level level={level} />);
    const shown = level.words
      .map((w) => w.chinese)
      .filter((chinese) => queryByText(chinese, { exact: true }));
    expect(shown.sort()).toEqual([...expected].sort());
  });

  it("calls levels 7 to 9, which are one list, Level 7–9", () => {
    const advanced: HskLevel = {
      level: 7,
      words: [
        { level: 7, no: 1, chinese: "哎呀", pinyin: "āiyā", english: "oh" },
      ],
    };
    const { getByRole } = render(() => <Level level={advanced} />);
    expect(getByRole("heading", { level: 2 })).toHaveTextContent(
      "Level 7–9 - 0 / 1 -0%",
    );
  });
});
