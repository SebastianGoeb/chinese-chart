import { vi } from "vitest";

/**
 * jsdom has no layout. This stands in for the parts virtual lists use: every
 * row is 100px high, the screen fits 10 of them, and the list starts at the
 * top of the page.
 */
const rowHeight = 100;
let scrolled = 0;

let screenWidth = 390;
const mediaQueries: { minWidth: number; target: EventTarget }[] = [];

/** Understands `(width >= 48rem)`; `setScreenWidth` changes the answer. */
export function matchMedia(query: string): MediaQueryList {
  const minWidth = 16 * Number(/^\(width >= (\d+)rem\)$/.exec(query)![1]);
  const target = Object.defineProperty(new EventTarget(), "matches", {
    get: () => screenWidth >= minWidth,
  });
  mediaQueries.push({ minWidth, target });
  return target as MediaQueryList;
}

export function setScreenWidth(width: number) {
  const before = screenWidth;
  screenWidth = width;
  for (const { minWidth, target } of mediaQueries) {
    if (before >= minWidth !== width >= minWidth) {
      target.dispatchEvent(new Event("change"));
    }
  }
}

export function installLayout() {
  scrolled = 0;
  setScreenWidth(390);
  vi.stubGlobal("innerHeight", 10 * rowHeight);
  vi.stubGlobal(
    "ResizeObserver",
    class {
      private connected = true;
      constructor(private report: () => void) {}
      observe() {
        queueMicrotask(() => this.connected && this.report());
      }
      disconnect() {
        this.connected = false;
      }
    },
  );
  Element.prototype.getBoundingClientRect = function (this: HTMLElement) {
    const rows = Number(/calc\((\d+) \*/.exec(this.style.height)?.[1] ?? 0);
    return new DOMRect(0, -scrolled, 0, rows * rowHeight);
  };
}

/** Scrolls so that `row` is at the top of the screen. */
export function scrollToRow(row: number) {
  scrolled = row * rowHeight;
  window.dispatchEvent(new Event("scroll"));
}

/** Waits until the page has been laid out for the first time. */
export const firstLayout = () => new Promise((resolve) => setTimeout(resolve));
