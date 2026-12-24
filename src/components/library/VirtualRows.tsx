import { Accessor, For, createSignal, flush, onSettled } from "solid-js";
import type { Element as SolidElement } from "solid-js";
import { nextBudget } from "../../services/frame-budget";
import { moveRows, rowsNearScreen } from "../../services/row-window";

/**
 * Brings in missing rows, with at most `budget` items in them. Returns how many
 * items it brought in, and whether there are rows left to bring in.
 */
type Update = (budget: number) => { used: number; done: boolean };

/**
 * All lists on the page are updated together, once per frame: reading a
 * position after another list has changed the page would make the browser lay
 * the page out once per list.
 */
const lists = new Set<Update>();
let budget = 256;
let pendingFrame: number | undefined;
/** When the last frame was drawn, if the one before this was one of ours. */
let lastFrame: number | undefined;

function updateLists() {
  let left = budget;
  let allDone = true;
  for (const update of lists) {
    const { used, done } = update(left);
    left -= used;
    allDone &&= done;
  }
  // Apply it now, so the rows are there in the frame that is being drawn.
  flush();
  if (!allDone) {
    updateNextFrame();
  }
}

function updateNextFrame() {
  pendingFrame ??= requestAnimationFrame((time) => {
    pendingFrame = undefined;
    // A long gap is a pause in scrolling, not a slow frame.
    const frameTime = lastFrame === undefined ? 0 : time - lastFrame;
    if (frameTime > 0 && frameTime < 500) {
      budget = nextBudget(budget, frameTime);
    }
    lastFrame = time;
    updateLists();
  });
}

function addList(update: Update) {
  if (lists.size === 0) {
    window.addEventListener("scroll", updateNextFrame, { passive: true });
    window.addEventListener("resize", updateNextFrame);
  }
  lists.add(update);
  return () => {
    lists.delete(update);
    if (lists.size === 0) {
      window.removeEventListener("scroll", updateNextFrame);
      window.removeEventListener("resize", updateNextFrame);
    }
  };
}

/**
 * A long list of equally high rows (`--row-height`) in a scrolling page, of
 * which only those near the screen exist. Row elements are reused while
 * scrolling, so `children` runs once per element and gets the row it shows as
 * an accessor. When scrolling is faster than the device can keep up with, rows
 * follow over the next frames, so that the scrolling itself stays smooth.
 */
function VirtualRows(props: {
  rows: number;
  itemsPerRow: number;
  /**
   * A row to keep wherever the page is scrolled to. Unlike the others, it may
   * have content that reaches beyond it.
   */
  keep?: number;
  /** Drawn where rows are not there yet. */
  placeholder?: SolidElement;
  children: (row: Accessor<number>) => SolidElement;
}) {
  let container: HTMLDivElement | undefined;
  const [shown, setShown] = createSignal<number[]>([]);

  const rows = () => {
    // The list may have become shorter since the last update.
    const existing = shown().filter((row) => row < props.rows);
    return props.keep === undefined || existing.includes(props.keep)
      ? existing
      : [...existing, props.keep];
  };

  function update(budget: number) {
    const { top, height } = container!.getBoundingClientRect();
    const near = rowsNearScreen({
      top,
      rows: props.rows,
      rowHeight: height / props.rows,
      screenHeight: window.innerHeight,
    });
    const limit = Math.floor(budget / props.itemsPerRow);
    const next = moveRows(shown(), near, limit);
    setShown(next.shown);
    return { used: next.moved * props.itemsPerRow, done: next.done };
  }

  onSettled(() => {
    const removeList = addList(update);
    // Reports the first layout and every later change of height (zoom, filter),
    // each time before the browser draws.
    const observer = new ResizeObserver(updateLists);
    observer.observe(container!);
    return () => {
      observer.disconnect();
      removeList();
    };
  });

  return (
    <div
      ref={(element) => (container = element)}
      class="relative"
      style={{ height: `calc(${props.rows} * var(--row-height))` }}
    >
      {props.placeholder}
      <For each={rows()} keyed={false}>
        {(row) => (
          // Placed with `top` and not a transform: that would trap fixed
          // elements, such as a word's panel on a phone, inside the row.
          <div
            class={[
              "absolute inset-x-0 h-(--row-height)",
              // Lets the browser update a row without looking at the others.
              row() !== props.keep && "contain-strict",
            ]}
            style={{ top: `calc(${row()} * var(--row-height))` }}
          >
            {props.children(row)}
          </div>
        )}
      </For>
    </div>
  );
}

export default VirtualRows;
