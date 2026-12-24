import { render, waitFor } from "@solidjs/testing-library";
import userEvent from "@testing-library/user-event";
import { flush } from "solid-js";
import { beforeEach, describe, expect, it } from "vitest";
import { HskWord } from "../../services/hsk";
import { setZoom } from "../../state/config";
import { setOpenWord } from "../../state/levels";
import { firstLayout, scrollToRow, setScreenWidth } from "../../test/layout";
import { resetState } from "../../test/reset-state";
import WordGrid from "./WordGrid";

beforeEach(resetState);

/** Words called "0", "1", "2" and so on. */
const words = (count: number): HskWord[] =>
  Array.from({ length: count }, (_, i) => ({
    level: 1,
    no: i,
    chinese: String(i),
    sense: "",
    key: String(i),
    pinyin: `pinyin ${i}`,
    english: "",
  }));

const tiles = (container: HTMLElement) =>
  [...container.querySelectorAll(".font-kaiti")] as HTMLElement[];

/** The rows on the page from top to bottom: where each is and its words. */
const rows = (container: HTMLElement) =>
  [...container.querySelectorAll<HTMLElement>(".grid")]
    .map((row) => ({
      row: Number(/calc\((\d+) \*/.exec(row.parentElement!.style.top)![1]),
      words: tiles(row).map((tile) => tile.textContent),
    }))
    .sort((a, b) => a.row - b.row);

describe("WordGrid", () => {
  it.each([
    ["phone", 390, 100, 4],
    ["phone", 390, 50, 8],
    ["phone", 390, 25, 16],
    ["tablet", 820, 100, 6],
    ["tablet", 820, 50, 12],
    ["tablet", 820, 25, 24],
    ["computer", 1280, 100, 8],
    ["computer", 1280, 50, 16],
    ["computer", 1280, 25, 32],
  ] as const)(
    "on a %s (%ipx) at %i%%, has %i words next to each other",
    async (_device, width, zoom, columns) => {
      setScreenWidth(width);
      setZoom(zoom);
      flush();
      const { container } = render(() => <WordGrid words={words(40)} />);
      await firstLayout();
      expect(rows(container)[0].words).toHaveLength(columns);
    },
  );

  it("has only the words near the screen, out of thousands", async () => {
    const { container } = render(() => <WordGrid words={words(4000)} />);
    await firstLayout();
    // 10 rows on the screen, 10 more around it, and one that is cut off
    expect(rows(container).map((r) => r.row)).toEqual(
      Array.from({ length: 21 }, (_, i) => i),
    );
    expect(rows(container)[20].words).toEqual(["80", "81", "82", "83"]);
  });

  it("shows other words in the same tiles after scrolling", async () => {
    const { container } = render(() => <WordGrid words={words(4000)} />);
    await firstLayout();
    const before = tiles(container);
    scrollToRow(500);
    await waitFor(() => expect(rows(container)[0].row).toBe(495));
    expect(rows(container)[0].words).toEqual(["1980", "1981", "1982", "1983"]);
    expect(rows(container)).toHaveLength(21);
    expect(new Set(tiles(container))).toEqual(new Set(before));
  });

  it("shows the last words, in a row that is not full", async () => {
    const { container } = render(() => <WordGrid words={words(4001)} />);
    await firstLayout();
    scrollToRow(990);
    await waitFor(() =>
      expect(rows(container).pop()).toEqual({ row: 1000, words: ["4000"] }),
    );
  });

  it("brings in the middle of the screen first when it is a lot at once", async () => {
    setZoom(25);
    flush();
    const { container } = render(() => <WordGrid words={words(16000)} />);
    await firstLayout();
    scrollToRow(500);
    await waitFor(() =>
      expect(rows(container).some((r) => r.row === 505)).toBe(true),
    );
    expect(rows(container).some((r) => r.row === 495)).toBe(false);
    // the rest follows by itself
    await waitFor(() =>
      expect(rows(container).map((r) => r.row)).toEqual(
        Array.from({ length: 21 }, (_, i) => 495 + i),
      ),
    );
  });

  it("keeps an open word while it is scrolled out of sight", async () => {
    const { container, getByText, queryByText } = render(() => (
      <WordGrid words={words(4000)} />
    ));
    await firstLayout();
    await userEvent.click(getByText("5"));
    scrollToRow(500);
    await waitFor(() => expect(queryByText("9")).toBeNull());
    expect(getByText("pinyin 5")).toBeInTheDocument();
    expect(rows(container)).toHaveLength(22);

    setOpenWord(undefined);
    flush();
    expect(queryByText("5")).toBeNull();
  });

  it("does not cut off the panel of an open word", async () => {
    const { getByText } = render(() => <WordGrid words={words(8)} />);
    await firstLayout();
    const row = getByText("5").closest(".grid")!.parentElement;
    expect(row).toHaveClass("contain-strict");
    await userEvent.click(getByText("5"));
    expect(row).not.toHaveClass("contain-strict");
  });

  it("draws an empty tile for every word of the full rows", async () => {
    const { container } = render(() => <WordGrid words={words(10)} />);
    await firstLayout();
    const placeholders =
      container.querySelector<HTMLElement>(".tile-placeholders")!;
    expect(placeholders.style.height).toBe("calc(2 * var(--row-height))");
    expect(placeholders.style.backgroundSize).toBe("25% var(--row-height)");
  });
});
