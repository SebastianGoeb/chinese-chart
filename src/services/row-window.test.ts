import { describe, expect, it } from "vitest";
import { moveRows, rowsNearScreen } from "./row-window";

describe("rowsNearScreen", () => {
  // The screen fits 10 rows, so the window is 10 + 5 on each side + 1 partial.
  it.each([
    // top, rows, first, count, middle
    ["at the start of a long list", 0, 100, 0, 21, 5],
    ["scrolled 30 rows down", -3000, 100, 25, 21, 35],
    ["scrolled half a row further", -3050, 100, 25, 21, 35],
    ["at the end of a long list", -9000, 100, 79, 21, 95],
    ["a list shorter than the screen", 200, 3, 0, 3, 3],
    ["a list that starts just below the screen", 1200, 100, 0, 21, -7],
    ["a list that ended just above the screen", -10200, 100, 79, 21, 107],
    ["a list far below the screen", 1500, 100, 0, 0, 0],
    ["a list far above the screen", -10500, 100, 0, 0, 0],
    ["an empty list", 0, 0, 0, 0, 0],
  ])("%s", (_name, top, rows, first, count, middle) => {
    const list = { top, rows, rowHeight: 100, screenHeight: 1000 };
    expect(rowsNearScreen(list)).toEqual({ first, count, middle });
  });
});

describe("moveRows", () => {
  it.each([
    // shown, first, count, middle, limit, expected, moved, done
    ["creates the first rows", [], 0, 3, 1, 9, [0, 1, 2], 3, true],
    ["changes nothing", [0, 1, 2], 0, 3, 1, 9, [0, 1, 2], 0, true],
    ["reuses one element", [0, 1, 2], 1, 3, 2, 9, [3, 1, 2], 1, true],
    ["reuses all after a jump", [0, 1, 2], 7, 3, 8, 9, [7, 8, 9], 3, true],
    ["middle first, then the rest", [0, 1, 2], 7, 3, 8, 1, [8, 1, 2], 1, false],
    ["(the rest)", [8, 1, 2], 7, 3, 8, 2, [8, 7, 9], 2, true],
    ["the screen's middle, not the list's", [], 0, 3, -4, 1, [0], 1, false],
    [
      "drops elements it needs no more",
      [0, 1, 2, 3],
      1,
      2,
      1,
      9,
      [1, 2],
      0,
      true,
    ],
    ["drops all when the list is far away", [0, 1], 0, 0, 0, 9, [], 0, true],
  ])("%s", (_name, before, first, count, middle, limit, shown, moved, done) => {
    expect(moveRows(before, { first, count, middle }, limit)).toEqual({
      shown,
      moved,
      done,
    });
  });
});
