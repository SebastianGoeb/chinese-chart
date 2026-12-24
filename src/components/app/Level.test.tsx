import { render } from "@solidjs/testing-library";
import { beforeEach, describe, expect, it } from "vitest";
import { HskLevel, HskWord } from "../../services/hsk";
import { setKnownWords } from "../../state/known";
import { setQuery } from "../../state/search";
import { firstLayout } from "../../test/layout";
import { resetState } from "../../test/reset-state";
import Level from "./Level";

beforeEach(() => {
  resetState();
  setKnownWords(new Set(["爱好"]));
});

const word = (
  level: number,
  no: number,
  chinese: string,
  pinyin: string,
  english: string,
  sense = "",
): HskWord => ({
  level,
  no,
  chinese,
  sense,
  key: sense === "" ? chinese : `${chinese}-${sense}`,
  pinyin,
  english,
});

const level: HskLevel = {
  level: 3,
  words: [
    word(3, 1, "爱好", "àihào", "hobby"),
    word(3, 2, "衣服", "yīfu", "clothes"),
    word(3, 3, "安排", "ānpái", "arrange"),
    word(3, 4, "爱", "ài", "love"),
  ],
};

describe("Level", () => {
  it("shows how many words are known, with a percentage", () => {
    const { getByRole } = render(() => <Level level={level} />);
    expect(getByRole("heading", { level: 2 })).toHaveTextContent(
      "Level 3 - 1 / 4 -25%",
    );
  });

  it("shows every word when the filter is blank", async () => {
    setQuery("  ");
    const { getAllByText } = render(() => <Level level={level} />);
    await firstLayout();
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
  ])("filters by %s (%s)", async (_name, query, expected) => {
    setQuery(query);
    const { queryByText } = render(() => <Level level={level} />);
    await firstLayout();
    const shown = level.words
      .map((w) => w.chinese)
      .filter((chinese) => queryByText(chinese, { exact: true }));
    expect(shown.sort()).toEqual([...expected].sort());
  });

  it("counts the senses of a word one by one", () => {
    setKnownWords(new Set(["点-verb"]));
    const senses: HskLevel = {
      level: 2,
      words: [
        word(2, 1, "点", "diǎn", "point", "measure word"),
        word(2, 2, "点", "diǎn", "to order", "verb"),
      ],
    };
    const { getByRole } = render(() => <Level level={senses} />);
    expect(getByRole("heading", { level: 2 })).toHaveTextContent(
      "Level 2 - 1 / 2 -50%",
    );
  });

  it("calls levels 7 to 9, which are one list, Level 7–9", () => {
    const advanced: HskLevel = {
      level: 7,
      words: [word(7, 1, "哎呀", "āiyā", "oh")],
    };
    const { getByRole } = render(() => <Level level={advanced} />);
    expect(getByRole("heading", { level: 2 })).toHaveTextContent(
      "Level 7–9 - 0 / 1 -0%",
    );
  });
});
