/** A run of rows: `count` of them, starting at row `first`. */
export interface RowWindow {
  first: number;
  count: number;
  /** The row in the middle of the screen; outside the list if the list is. */
  middle: number;
}

/**
 * The rows worth having on the page: those on the screen, and half a screen
 * more on both sides so that scrolling finds them already there.
 *
 * `count` stays the same while scrolling through a list, also at its ends, so
 * scrolling moves rows but does not add or remove any.
 */
export function rowsNearScreen(list: {
  /** Where the list starts, in pixels below the top of the screen. */
  top: number;
  rows: number;
  rowHeight: number;
  screenHeight: number;
}): RowWindow {
  const { top, rows, rowHeight, screenHeight } = list;
  const start = -screenHeight / 2 - top;
  const end = start + 2 * screenHeight;
  if (rows === 0 || end <= 0 || start >= rows * rowHeight) {
    return { first: 0, count: 0, middle: 0 };
  }

  const count = Math.min(rows, Math.ceil((end - start) / rowHeight) + 1);
  const first = Math.floor(start / rowHeight);
  return {
    first: Math.max(0, Math.min(first, rows - count)),
    count,
    middle: Math.floor((screenHeight / 2 - top) / rowHeight),
  };
}

/**
 * Decides which row each row element shows next, given what they show now.
 *
 * A row that is still near the screen keeps its element. A row that is missing
 * takes over the element of one that is not, so nothing is created or thrown
 * away while scrolling. At most `limit` rows are brought in at once, those in
 * the middle of the screen first; call it again for the rest.
 */
export function moveRows(
  shown: number[],
  { first, count, middle }: RowWindow,
  limit: number,
): { shown: number[]; moved: number; done: boolean } {
  const isNear = (row: number) => row >= first && row < first + count;
  const present = new Set(shown);
  const missing = Array.from({ length: count }, (_, i) => first + i)
    .filter((row) => !present.has(row))
    .sort((a, b) => Math.abs(a - middle) - Math.abs(b - middle));

  const next = [...shown];
  const free = [...shown.keys()].filter((element) => !isNear(shown[element]));
  // Top to bottom, so that the first rows are read out in the right order.
  const incoming = missing.slice(0, limit).sort((a, b) => a - b);
  for (const row of incoming) {
    next[free.shift() ?? next.length] = row;
  }
  return {
    // Fewer rows are needed after zooming in, or when the list gets shorter.
    shown: next.length > count ? next.filter(isNear) : next,
    moved: incoming.length,
    done: missing.length <= limit,
  };
}
