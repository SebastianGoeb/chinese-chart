import { render } from "@solidjs/testing-library";
import { flush } from "solid-js";
import { beforeEach, describe, expect, it } from "vitest";
import { HskWord } from "../../services/hsk";
import { setKnownWords, setKnownWordsSignal } from "../../state/known";
import { resetState } from "../../test/reset-state";
import Overview from "./Overview";

beforeEach(resetState);

const words = ["一", "二", "三", "四"].map((chinese, i): HskWord => ({
  level: 1,
  no: i + 1,
  chinese,
  sense: "",
  key: chinese,
  pinyin: "",
  english: "",
}));

/** Each square in order: # is known, . is not. */
const picture = (box: HTMLElement) =>
  [...box.children]
    .map((e) => (e.classList.contains("bg-emerald-600") ? "#" : "."))
    .join("");

describe("Overview", () => {
  it.each([
    [[], "....", "0 of 4 words known"],
    [["三"], "#...", "1 of 4 words known"],
    [["二", "四"], "##..", "2 of 4 words known"],
    [["一", "二", "三", "四"], "####", "4 of 4 words known"],
  ])("knowing %j is drawn as %s", (known, expected, label) => {
    setKnownWords(new Set(known));
    const { getByRole } = render(() => <Overview words={words} />);
    const box = getByRole("img", { name: label });
    expect(picture(box)).toBe(expected);
    expect(box).toHaveTextContent("");
  });

  it("fills up when a word becomes known", () => {
    const { getByRole } = render(() => <Overview words={words} />);
    setKnownWords(new Set(["四"]));
    flush();
    expect(picture(getByRole("img"))).toBe("#...");
  });

  it("shows every word as unknown before the first setup", () => {
    setKnownWordsSignal(undefined);
    const { getByRole } = render(() => <Overview words={words} />);
    expect(picture(getByRole("img"))).toBe("....");
  });
});
