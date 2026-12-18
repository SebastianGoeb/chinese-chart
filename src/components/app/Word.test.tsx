import { render } from "@solidjs/testing-library";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { HskWord } from "../../services/hsk";
import { openWord } from "../../state/levels";
import { resetState } from "../../test/reset-state";
import Word from "./Word";

beforeEach(resetState);

const word = (chinese: string, no = 1): HskWord => ({
  level: 1,
  no,
  chinese,
  pinyin: "yīfu",
  english: "clothes",
});

describe("Word", () => {
  it("is a grey tile until its interval is positive", () => {
    const intervals = new Map([
      ["已学", 5],
      ["零", 0],
    ]);
    const { getByText } = render(() => (
      <div>
        <Word word={word("已学")} intervals={intervals} />
        <Word word={word("零")} intervals={intervals} />
        <Word word={word("没")} intervals={intervals} />
      </div>
    ));
    expect(getByText("已学")).toHaveClass("bg-slate-200", "border-slate-500");
    expect(getByText("零")).toHaveClass("bg-slate-100");
    expect(getByText("没")).toHaveClass("bg-slate-100");
  });

  it.each([
    ["衣服", "1.5rem"],
    ["一二三", "1rem"],
    ["一二三四", "1rem"],
    ["一二三四五", "0.75rem"],
  ])("sizes %s at %s", (chinese, size) => {
    const { getByText } = render(() => (
      <Word word={word(chinese)} intervals={new Map()} />
    ));
    expect(getByText(chinese).style.fontSize).toBe(size);
  });

  it("opens pinyin and meaning on click and closes them on a second click", async () => {
    const { getByText, queryByText } = render(() => (
      <Word word={word("衣服")} intervals={new Map()} />
    ));
    expect(queryByText("yīfu")).not.toBeInTheDocument();

    await userEvent.click(getByText("衣服"));
    expect(getByText("yīfu")).toBeInTheDocument();
    expect(getByText("clothes")).toBeInTheDocument();
    expect(getByText("衣服")).toHaveClass("z-20");

    await userEvent.click(getByText("衣服"));
    expect(queryByText("yīfu")).not.toBeInTheDocument();
  });

  it("closes when another word is opened", async () => {
    const { getByText, queryByText } = render(() => (
      <div>
        <Word word={word("衣服", 1)} intervals={new Map()} />
        <Word word={{ ...word("爱", 2), pinyin: "ài" }} intervals={new Map()} />
      </div>
    ));
    await userEvent.click(getByText("衣服"));
    await userEvent.click(getByText("爱"));
    expect(openWord()).toEqual({ level: 1, no: 2 });
    expect(queryByText("yīfu")).not.toBeInTheDocument();
    expect(getByText("ài")).toBeInTheDocument();
  });
});
