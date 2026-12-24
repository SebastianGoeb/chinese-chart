import { render } from "@solidjs/testing-library";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { HskWord } from "../../services/hsk";
import {
  knownWords,
  setKnownWords,
  setKnownWordsSignal,
} from "../../state/known";
import { openWord, setMarking } from "../../state/levels";
import { resetState } from "../../test/reset-state";
import Word from "./Word";

beforeEach(resetState);

const word = (chinese: string, no = 1, sense = ""): HskWord => ({
  level: 1,
  no,
  chinese,
  sense,
  key: sense === "" ? chinese : `${chinese}-${sense}`,
  pinyin: "yīfu",
  english: "clothes",
});

describe("Word", () => {
  it("is a green tile when the word is known and a plain one when it isn't", () => {
    setKnownWords(new Set(["已学"]));
    const { getByText } = render(() => (
      <div>
        <Word word={word("已学")} />
        <Word word={word("没")} />
      </div>
    ));
    expect(getByText("已学")).toHaveClass(
      "bg-(--tile-known)",
      "border-known-line",
    );
    expect(getByText("没")).toHaveClass("bg-surface");
  });

  it.each([
    ["衣服", "short"],
    ["一二三", "medium"],
    ["一二三四", "medium"],
    ["一二三四五", "long"],
  ])("gives %s the font size for %s words", (chinese, size) => {
    const { getByText } = render(() => <Word word={word(chinese)} />);
    expect(getByText(chinese).style.fontSize).toBe(`var(--tile-font-${size})`);
  });

  // Positioned or clipped tiles make every tap slow; there are 11,000 of them.
  it("is positioned only while open, and clipped only when it may not fit", async () => {
    const { getByText } = render(() => (
      <div>
        <Word word={word("一二三", 1)} />
        <Word word={word("一二三四", 2)} />
      </div>
    ));
    const short = getByText("一二三");
    expect(short).not.toHaveClass("overflow-hidden");
    expect(getByText("一二三四")).toHaveClass("overflow-hidden");

    expect(short.parentElement).not.toHaveClass("relative");
    await userEvent.click(short);
    expect(short.parentElement).toHaveClass("relative");
  });

  it("opens pinyin and meaning on click and closes them on a second click", async () => {
    const { getByText, queryByText } = render(() => (
      <Word word={word("衣服")} />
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
        <Word word={word("衣服", 1)} />
        <Word word={{ ...word("爱", 2), pinyin: "ài" }} />
      </div>
    ));
    await userEvent.click(getByText("衣服"));
    await userEvent.click(getByText("爱"));
    expect(openWord()).toEqual({ level: 1, no: 2 });
    expect(queryByText("yīfu")).not.toBeInTheDocument();
    expect(getByText("ài")).toBeInTheDocument();
  });

  it("has a checkbox in the panel that shows whether the word is known", async () => {
    setKnownWords(new Set(["衣服"]));
    const { getByText, getByRole } = render(() => (
      <div>
        <Word word={word("衣服", 1)} />
        <Word word={word("爱", 2)} />
      </div>
    ));
    await userEvent.click(getByText("衣服"));
    expect(getByRole("checkbox", { name: "I know this word" })).toBeChecked();

    await userEvent.click(getByText("爱"));
    expect(
      getByRole("checkbox", { name: "I know this word" }),
    ).not.toBeChecked();
  });

  it("marks the word as known and unknown with the checkbox", async () => {
    const { getByText, getByRole } = render(() => <Word word={word("衣服")} />);
    await userEvent.click(getByText("衣服"));

    await userEvent.click(getByRole("checkbox"));
    expect(knownWords()).toEqual(new Set(["衣服"]));
    expect(getByText("衣服")).toHaveClass("bg-(--tile-known)");

    await userEvent.click(getByRole("checkbox"));
    expect(knownWords()).toEqual(new Set());
    expect(getByText("衣服")).toHaveClass("bg-surface");
  });

  it("keeps the senses of one headword apart", async () => {
    const { getAllByText, getByRole } = render(() => (
      <div>
        <Word word={word("点", 1, "measure word")} />
        <Word word={word("点", 2, "verb")} />
      </div>
    ));
    const [first, second] = getAllByText("点");

    await userEvent.click(first);
    await userEvent.click(getByRole("checkbox"));
    expect(knownWords()).toEqual(new Set(["点-measure word"]));
    expect(first).toHaveClass("bg-(--tile-known)");
    expect(second).toHaveClass("bg-surface");
  });

  it("shows the sense next to the pinyin, unless the sense is the pinyin", async () => {
    const { getByText, queryByText } = render(() => (
      <div>
        <Word word={word("点", 1, "measure word")} />
        <Word word={word("还", 2, "yīfu")} />
      </div>
    ));
    await userEvent.click(getByText("点"));
    expect(getByText(/· measure word/)).toBeInTheDocument();

    await userEvent.click(getByText("还"));
    expect(queryByText(/·/)).not.toBeInTheDocument();
  });

  it("toggles known with a single tap while marking, without opening the panel", async () => {
    setMarking(true);
    const { getByText, queryByRole } = render(() => (
      <div>
        <Word word={word("衣服", 1)} />
        <Word word={word("爱", 2)} />
      </div>
    ));

    await userEvent.click(getByText("衣服"));
    await userEvent.click(getByText("爱"));
    expect(knownWords()).toEqual(new Set(["衣服", "爱"]));
    expect(getByText("衣服")).toHaveClass("bg-(--tile-known)");

    await userEvent.click(getByText("衣服"));
    expect(knownWords()).toEqual(new Set(["爱"]));
    expect(getByText("衣服")).toHaveClass("bg-surface");
    expect(queryByRole("checkbox")).toBeNull();
  });

  it("treats every word as unknown before the first setup", () => {
    setKnownWordsSignal(undefined);
    const { getByText } = render(() => <Word word={word("衣服")} />);
    expect(getByText("衣服")).toHaveClass("bg-surface");
  });
});
